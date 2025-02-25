
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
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

    // Convert file to base64
    const fileBuffer = await fileData.arrayBuffer();
    const base64String = btoa(String.fromCharCode(...new Uint8Array(fileBuffer)));

    // Call OpenAI API
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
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
            content: `You are an expert document analyzer. Analyze the provided document and return a JSON object with the following structure:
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
            content: `Analyze this document: ${document.file_name}\n\nContent: ${base64String}`
          }
        ]
      })
    });

    if (!openAIResponse.ok) {
      const error = await openAIResponse.json();
      console.error('OpenAI API error:', error);
      throw new Error('Failed to analyze document with OpenAI');
    }

    const aiData = await openAIResponse.json();
    const analysis = JSON.parse(aiData.choices[0].message.content);

    // Update document status
    const { error: updateError } = await supabase
      .from('documents')
      .update({ 
        status: 'completed',
        analysis: analysis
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
