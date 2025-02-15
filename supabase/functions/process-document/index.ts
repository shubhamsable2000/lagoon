import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1'
import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.min.mjs'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Configure PDF.js for server environment
const pdfjsLib = pdfjs;

// Properly configure the worker for server-side usage
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.worker.min.mjs';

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

    try {
      // Load the PDF document with explicit worker configuration
      const pdfData = new Uint8Array(await fileData.arrayBuffer());
      const loadingTask = pdfjsLib.getDocument({
        data: pdfData,
        standardFontDataUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/standard_fonts/',
      });
      
      const pdfDoc = await loadingTask.promise;
      console.log("Number of pages:", pdfDoc.numPages);

      // Extract text from all pages
      let fullText = '';
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item: any) => item.str)
          .join(' ');
        fullText += pageText + '\n\n';
      }

      console.log("Successfully extracted text, length:", fullText.length);

      // Update document with extracted text
      const { error: updateError } = await supabaseClient
        .from('documents')
        .update({ 
          text_content: fullText,
          status: 'processed',
          text_extraction_error: null
        })
        .eq('id', documentId);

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
      const systemPrompt = `You are a professional document analyzer. Your task is to analyze the provided document and generate a concise summary, extract key points, and suggest relevant questions a user might ask about this document. 

Format your response EXACTLY like this template, including the exact section headers and numbering:

SUMMARY:
[Write 2-3 sentences summarizing the main points and purpose of the document]

KEY POINTS:
1. [First key point - focus on the most important information or requirements]
2. [Second key point - highlight crucial details or obligations]
3. [Third key point - note any deadlines, conditions, or important terms]

QUESTIONS:
1. [First suggested question about important details or clarifications needed]
2. [Second suggested question about requirements or obligations]
3. [Third suggested question about next steps or implications]

YOUR RESPONSE MUST:
- Include exactly these three sections with exactly these headers
- Have exactly 3 key points
- Have exactly 3 suggested questions
- Use numerical listing (1., 2., 3.) not bullet points
- Never skip numbers or use letter bullets
- Keep responses focused on the actual content and purpose of the document`;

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
              content: systemPrompt
            },
            {
              role: "user",
              content: `Analyze this document and provide the analysis in the exact format specified:\n${fullText}`
            }
          ],
          temperature: 0.7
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
      console.log("Raw AI content:", aiContent);

      // More robust section extraction
      const sections = {
        summary: '',
        keyPoints: [],
        questions: []
      };

      // Extract sections with more flexible regex patterns
      const summaryMatch = aiContent.match(/SUMMARY:\s*([\s\S]*?)(?=KEY POINTS:|$)/i);
      const keyPointsMatch = aiContent.match(/KEY POINTS:\s*([\s\S]*?)(?=QUESTIONS:|$)/i);
      const questionsMatch = aiContent.match(/QUESTIONS:\s*([\s\S]*?)$/i);

      if (!summaryMatch) throw new Error('Could not extract summary section');
      if (!keyPointsMatch) throw new Error('Could not extract key points section');
      if (!questionsMatch) throw new Error('Could not extract questions section');

      // Process summary
      sections.summary = summaryMatch[1].trim();
      if (!sections.summary) {
        throw new Error('Summary section is empty');
      }

      // Process key points
      const keyPointsText = keyPointsMatch[1];
      sections.keyPoints = keyPointsText
        .split('\n')
        .map(line => line.trim())
        .filter(line => /^\d+\.\s*.+/.test(line))
        .map(point => point.replace(/^\d+\.\s*/, ''));

      if (sections.keyPoints.length < 3) {
        throw new Error(`Not enough key points found (${sections.keyPoints.length})`);
      }

      // Process questions
      const questionsText = questionsMatch[1];
      sections.questions = questionsText
        .split('\n')
        .map(line => line.trim())
        .filter(line => /^\d+\.\s*.+/.test(line))
        .map(question => question.replace(/^\d+\.\s*/, ''));

      if (sections.questions.length < 3) {
        console.error("Parsed questions:", sections.questions);
        throw new Error(`Not enough questions found (${sections.questions.length}). Raw questions section: ${questionsText}`);
      }

      console.log("Successfully parsed content:", sections);

      // Save the summary
      const { error: summaryError } = await supabaseClient
        .from('document_summaries')
        .upsert({
          document_id: documentId,
          summary: sections.summary,
          key_points: sections.keyPoints,
          suggested_questions: sections.questions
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
    } catch (extractionError) {
      console.error("Error extracting text:", extractionError);
      
      // Update document with error
      await supabaseClient
        .from('documents')
        .update({ 
          status: 'error',
          text_extraction_error: extractionError.message || 'Failed to extract text from PDF'
        })
        .eq('id', documentId);
      
      throw extractionError;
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
