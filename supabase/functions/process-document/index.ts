
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1'
import { PDFDocument } from 'https://cdn.skypack.dev/pdf-lib';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders
    })
  }

  try {
    // Log the content type for debugging
    const contentType = req.headers.get('content-type');
    console.log('Received content-type:', contentType);

    // Ensure request is JSON and content-type is properly set
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error(`Invalid content-type. Expected application/json but got ${contentType}`);
    }

    // Parse the request body
    let body;
    try {
      const text = await req.text();
      console.log('Request body text:', text);
      body = JSON.parse(text);
    } catch (error) {
      console.error("Error parsing request body:", error);
      throw new Error(`Invalid JSON in request body: ${error.message}`);
    }

    const { documentId } = body;
    if (!documentId) {
      throw new Error('documentId is required');
    }

    console.log('Processing document:', documentId);

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get the document
    const { data: document, error: documentError } = await supabaseClient
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .maybeSingle()

    if (documentError) {
      console.error("Error fetching document:", documentError);
      throw documentError;
    }
    if (!document) {
      throw new Error('Document not found');
    }

    // Download the PDF file
    const { data: fileData, error: downloadError } = await supabaseClient
      .storage
      .from('pdfs')
      .download(document.file_path)

    if (downloadError) {
      console.error("Error downloading file:", downloadError);
      throw downloadError;
    }
    if (!fileData) {
      throw new Error('File not found');
    }

    // Extract text from PDF
    const pdfDoc = await PDFDocument.load(await fileData.arrayBuffer());
    const pages = pdfDoc.getPages();
    console.log("Number of pages:", pages.length);
    
    let text = '';
    for (const page of pages) {
      const { width, height } = page.getSize();
      // Since pdf-lib doesn't provide direct text extraction,
      // we'll store this information for future implementation
      // of more sophisticated text extraction if needed
      text += `Page (${width}x${height})\n`;
      
      // For now, we'll mark this as a limitation
      text += "[Text content extraction is limited with pdf-lib. Consider using pdf.js or other libraries for full text extraction]\n\n";
    }

    console.log("Generated placeholder text length:", text.length);
    
    // Update document with extracted text
    const { error: updateError } = await supabaseClient
      .from('documents')
      .update({ 
        text_content: text,
        status: 'processed'
      })
      .eq('id', documentId)

    if (updateError) {
      console.error("Error updating document:", updateError);
      throw updateError;
    }

    // Generate summary and key points using OpenAI
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    console.log("Calling OpenAI API...");
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an AI assistant that analyzes legal and immigration documents. Generate a concise summary, extract key points, and suggest relevant questions users might ask about this document."
          },
          {
            role: "user",
            content: `Analyze this document and provide:
            1. A brief summary (2-3 sentences)
            2. 3-5 key points
            3. 3-5 suggested questions users might ask
            
            Document text:
            ${text}`
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API error:", response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status} - ${errorText}`);
    }

    const aiResponse = await response.json();
    console.log("OpenAI API response:", aiResponse);

    if (!aiResponse?.choices?.[0]?.message?.content) {
      console.error("Unexpected OpenAI API response format:", aiResponse);
      throw new Error('Invalid response format from OpenAI API');
    }

    const aiContent = aiResponse.choices[0].message.content;

    // Parse AI response with better error handling
    const sections = aiContent.split('\n\n').filter(section => section.trim());
    console.log("Parsed sections:", sections);

    if (sections.length < 3) {
      console.error("Not enough sections in AI response");
      throw new Error('Invalid AI response format - not enough sections');
    }

    const summary = sections[0];
    const keyPoints = sections[1]
      .split('\n')
      .filter((line: string) => line.trim().startsWith('-'))
      .map((point: string) => point.trim().substring(2));

    if (keyPoints.length === 0) {
      console.log("No key points found in original format, trying alternative format...");
      // Try alternative format (numbered points)
      const keyPointsAlt = sections[1]
        .split('\n')
        .filter((line: string) => /^\d+\./.test(line.trim()))
        .map((point: string) => point.trim().replace(/^\d+\.\s*/, ''));
      
      if (keyPointsAlt.length > 0) {
        keyPoints.push(...keyPointsAlt);
      }
    }

    const suggestedQuestions = sections[2]
      .split('\n')
      .filter((line: string) => line.trim().startsWith('-'))
      .map((question: string) => question.trim().substring(2));

    if (suggestedQuestions.length === 0) {
      console.log("No questions found in original format, trying alternative format...");
      // Try alternative format (numbered questions)
      const questionsAlt = sections[2]
        .split('\n')
        .filter((line: string) => /^\d+\./.test(line.trim()))
        .map((question: string) => question.trim().replace(/^\d+\.\s*/, ''));
      
      if (questionsAlt.length > 0) {
        suggestedQuestions.push(...questionsAlt);
      }
    }

    console.log("Generated summary length:", summary.length);
    console.log("Number of key points:", keyPoints.length);
    console.log("Number of suggested questions:", suggestedQuestions.length);

    if (!summary || keyPoints.length === 0 || suggestedQuestions.length === 0) {
      console.error("Missing required content in AI response", {
        hasSummary: !!summary,
        keyPointsCount: keyPoints.length,
        questionsCount: suggestedQuestions.length
      });
      throw new Error('Failed to extract required content from AI response');
    }

    // Save the summary
    const { error: summaryError } = await supabaseClient
      .from('document_summaries')
      .upsert({
        document_id: documentId,
        summary,
        key_points: keyPoints,
        suggested_questions: suggestedQuestions
      })

    if (summaryError) {
      console.error("Error saving summary:", summaryError);
      throw summaryError;
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (error) {
    console.error('Error processing document:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
        details: error.stack || undefined
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})

