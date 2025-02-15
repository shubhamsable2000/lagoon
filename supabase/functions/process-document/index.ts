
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

  try {
    console.log('Starting document processing...');
    
    // Parse request body with error handling
    let body;
    try {
      body = await req.json();
      console.log('Received request body:', JSON.stringify(body));
    } catch (e) {
      console.error("Error parsing request body:", e);
      return new Response(
        JSON.stringify({ error: "Invalid request body" }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const { documentId } = body;
    if (!documentId) {
      return new Response(
        JSON.stringify({ error: "documentId is required" }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Processing document:', documentId);

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase configuration is missing');
    }

    // Initialize Supabase client with retries
    const supabaseClient = createClient(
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

    // Get the document with retry logic
    let document;
    let retries = 3;
    while (retries > 0) {
      const { data, error } = await supabaseClient
        .from('documents')
        .select('*')
        .eq('id', documentId)
        .maybeSingle();

      if (error) {
        console.error(`Attempt ${4 - retries}: Error fetching document:`, error);
        retries--;
        if (retries === 0) {
          throw error;
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
        continue;
      }

      document = data;
      break;
    }

    if (!document) {
      return new Response(
        JSON.stringify({ error: "Document not found" }),
        { 
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    try {
      console.log('Attempting to download PDF file:', document.file_path);
      
      // Download the PDF file with timeout
      const downloadPromise = supabaseClient
        .storage
        .from('pdfs')
        .download(document.file_path);

      const timeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Download timeout')), 60000) // Increased timeout to 60s
      );

      const { data: fileData, error: downloadError } = await Promise.race([
        downloadPromise,
        timeout
      ]);

      if (downloadError) {
        console.error("Error downloading file:", downloadError);
        throw downloadError;
      }

      if (!fileData) {
        throw new Error('File not found or empty');
      }

      console.log('Successfully downloaded PDF file');

      // Convert Blob to ArrayBuffer and then to Uint8Array for pdf-parse
      const pdfData = new Uint8Array(await fileData.arrayBuffer());
      console.log('Converting PDF data');
      
      // Parse PDF with timeout
      const parsePromise = pdfParser(pdfData);
      const parseTimeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('PDF parsing timeout')), 60000) // Increased timeout to 60s
      );

      const pdfResult = await Promise.race([parsePromise, parseTimeout]);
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
        console.error("Error updating document:", updateError);
        throw updateError;
      }

      console.log('Document updated with extracted text');

      // Generate summary using OpenAI with timeout
      const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
      if (!openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }

      console.log('Sending text to OpenAI for analysis');
      const openaiPromise = fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: "gpt-4o-mini", // Fixed model name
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

      const openaiTimeout = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('OpenAI API timeout')), 60000) // Increased timeout to 60s
      );

      const openaiResponse = await Promise.race([openaiPromise, openaiTimeout]);
      console.log('Received response from OpenAI');

      if (!openaiResponse.ok) {
        const errorText = await openaiResponse.text();
        console.error("OpenAI API error:", openaiResponse.status, errorText);
        throw new Error(`OpenAI API error: ${openaiResponse.status} - ${errorText}`);
      }

      const aiResponse = await openaiResponse.json();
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

      // Save the summary with retry logic
      let summaryRetries = 3;
      while (summaryRetries > 0) {
        const { error: summaryError } = await supabaseClient
          .from('document_summaries')
          .upsert({
            document_id: documentId,
            summary,
            key_points: keyPoints,
            suggested_questions: suggestedQuestions
          });

        if (summaryError) {
          console.error(`Attempt ${4 - summaryRetries}: Error saving summary:`, summaryError);
          summaryRetries--;
          if (summaryRetries === 0) {
            throw summaryError;
          }
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        break;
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
      console.error('Error in text extraction:', error);
      // If text extraction or processing fails, update document status
      const { error: statusUpdateError } = await supabaseClient
        .from('documents')
        .update({ 
          status: 'extraction_failed',
          text_content: error.message || 'Text extraction failed. Please try uploading the document again or contact support.'
        })
        .eq('id', documentId);

      if (statusUpdateError) {
        console.error('Error updating document status:', statusUpdateError);
      }

      throw error;
    }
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
      }
    );
  }
});
