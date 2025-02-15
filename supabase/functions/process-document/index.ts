
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1'
import * as pdfParser from 'https://esm.sh/pdf-parse@1.1.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders,
      status: 204
    })
  }

  // Verify request method
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { 
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }

  let supabaseClient;

  try {
    console.log('Starting document processing...');
    
    // Parse request body with error handling
    let body;
    try {
      body = await req.json();
      console.log('Received request body:', JSON.stringify(body));
    } catch (e) {
      console.error("Error parsing request body:", e);
      throw new Error(`Invalid request body: ${e.message}`);
    }

    const { documentId } = body;
    if (!documentId) {
      throw new Error("documentId is required");
    }

    console.log('Processing document:', documentId);

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase configuration is missing');
    }

    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Initialize Supabase client
    supabaseClient = createClient(
      supabaseUrl,
      supabaseServiceKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false
        }
      }
    )

    // Get the document
    const { data: document, error: docError } = await supabaseClient
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .maybeSingle();

    if (docError) {
      throw new Error(`Error fetching document: ${docError.message}`);
    }

    if (!document) {
      throw new Error(`Document not found with ID: ${documentId}`);
    }

    console.log('Attempting to download PDF file:', document.file_path);
    
    // Download the PDF file
    const { data: fileData, error: downloadError } = await supabaseClient
      .storage
      .from('pdfs')
      .download(document.file_path);

    if (downloadError) {
      throw new Error(`Error downloading PDF: ${downloadError.message}`);
    }

    if (!fileData) {
      throw new Error('PDF file not found or empty');
    }

    console.log('Successfully downloaded PDF file');

    // Convert Blob to ArrayBuffer and then to Uint8Array for pdf-parse
    const pdfData = new Uint8Array(await fileData.arrayBuffer());
    console.log('Converting PDF data');
    
    // Parse PDF
    let pdfResult;
    try {
      pdfResult = await pdfParser(pdfData);
    } catch (parseError) {
      throw new Error(`Error parsing PDF: ${parseError.message}`);
    }

    console.log('Successfully extracted text from PDF');
    
    const fullText = `Document Analysis [${document.file_name}]\n\n${pdfResult.text}`;

    // Update document with extracted text
    const { error: updateError } = await supabaseClient
      .from('documents')
      .update({ 
        text_content: fullText,
        status: 'processed'
      })
      .eq('id', documentId);

    if (updateError) {
      throw new Error(`Error updating document with text: ${updateError.message}`);
    }

    console.log('Document updated with extracted text');
    console.log('Sending text to OpenAI for analysis');

    // Generate summary using OpenAI
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "gpt-4o",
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
            ${fullText}`
          }
        ]
      })
    });

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();
      throw new Error(`OpenAI API error: ${openaiResponse.status} - ${errorText}`);
    }

    const aiResponse = await openaiResponse.json();
    if (!aiResponse.choices?.[0]?.message?.content) {
      throw new Error('Invalid response from OpenAI API');
    }

    const aiContent = aiResponse.choices[0].message.content;
    console.log('Successfully received OpenAI analysis');

    // Parse AI response
    const sections = aiContent.split('\n\n');
    const summary = sections[0];
    const keyPoints = sections[1]
      .split('\n')
      .filter((line: string) => line.trim().startsWith('-'))
      .map((point: string) => point.trim().substring(2));
    const suggestedQuestions = sections[2]
      .split('\n')
      .filter((line: string) => line.trim().startsWith('-'))
      .map((question: string) => question.trim().substring(2));

    // Save the summary
    const { error: summaryError } = await supabaseClient
      .from('document_summaries')
      .upsert({
        document_id: documentId,
        summary,
        key_points: keyPoints,
        suggested_questions: suggestedQuestions
      });

    if (summaryError) {
      throw new Error(`Error saving summary: ${summaryError.message}`);
    }

    console.log('Successfully saved document summary');

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Document processed successfully"
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error processing document:', error);
    
    // Attempt to update document status if there's an error and we have a client
    if (supabaseClient && body?.documentId) {
      try {
        await supabaseClient
          .from('documents')
          .update({ 
            status: 'extraction_failed',
            text_content: `Processing failed: ${error.message}`
          })
          .eq('id', body.documentId);
      } catch (statusUpdateError) {
        console.error('Error updating document status:', statusUpdateError);
      }
    }

    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
        details: error.stack
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
