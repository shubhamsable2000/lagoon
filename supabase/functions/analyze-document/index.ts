
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CHUNK_SIZE = 3000; // Approximate number of characters per chunk
const MAX_CHUNKS = 5; // Maximum number of chunks to process

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { document_id } = await req.json();
    console.log('Received document_id:', document_id);

    if (!document_id) {
      throw new Error('No document ID provided');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const openaiKey = Deno.env.get('OPENAI_API_KEY');

    if (!supabaseUrl || !supabaseKey || !openaiKey) {
      throw new Error('Missing required environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get document from database
    const { data: document, error: dbError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', document_id)
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      throw new Error('Failed to fetch document');
    }

    if (!document) {
      throw new Error('Document not found');
    }

    console.log('Found document:', document.file_path);

    // Get the file from storage
    const { data: fileData, error: storageError } = await supabase.storage
      .from('documents')
      .download(document.file_path);

    if (storageError) {
      console.error('Storage error:', storageError);
      throw new Error('Failed to download file');
    }

    // Convert file to text chunks
    const fileBuffer = await fileData.arrayBuffer();
    const text = new TextDecoder().decode(fileBuffer);
    
    // Split text into chunks
    const chunks = [];
    for (let i = 0; i < text.length; i += CHUNK_SIZE) {
      chunks.push(text.slice(i, i + CHUNK_SIZE));
      if (chunks.length >= MAX_CHUNKS) break; // Limit number of chunks
    }

    console.log(`Split document into ${chunks.length} chunks`);

    // Process each chunk with OpenAI
    const chunkAnalyses = await Promise.all(chunks.map(async (chunk, index) => {
      console.log(`Processing chunk ${index + 1}/${chunks.length}`);
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are analyzing part ${index + 1} of ${chunks.length} of a document. Extract key points, concerns, and positive aspects.`
            },
            { role: 'user', content: chunk }
          ],
          temperature: 0.7,
          max_tokens: 1000,
        })
      });

      if (!response.ok) {
        const error = await response.json();
        console.error(`Error processing chunk ${index + 1}:`, error);
        throw new Error(`Failed to analyze chunk ${index + 1}`);
      }

      const result = await response.json();
      return result.choices[0].message.content;
    }));

    // Combine chunk analyses into final summary
    const combinationResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Combine the following document analysis chunks into a final analysis with this JSON structure:
              {
                "summary": "A concise summary of the document",
                "red_flags": ["List of potential issues or concerns"],
                "pros": ["List of positive aspects"],
                "cons": ["List of negative aspects"],
                "recommendation": "Your professional recommendation"
              }`
          },
          { 
            role: 'user', 
            content: chunkAnalyses.join('\n\n---\n\n')
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      })
    });

    if (!combinationResponse.ok) {
      const error = await combinationResponse.json();
      console.error('Error combining analyses:', error);
      throw new Error('Failed to combine analyses');
    }

    const finalResult = await combinationResponse.json();
    const analysis = JSON.parse(finalResult.choices[0].message.content);

    // Update document status and analysis in database
    const { error: updateError } = await supabase
      .from('documents')
      .update({ 
        status: 'completed',
        summary: analysis.summary,
        insights: [...analysis.pros, ...analysis.cons, ...analysis.red_flags]
      })
      .eq('id', document_id);

    if (updateError) {
      console.error('Update error:', updateError);
      throw new Error('Failed to update document status');
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        analysis: analysis
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('Error in analyze-document function:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'An unexpected error occurred',
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});
