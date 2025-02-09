
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { decode as base64Decode } from "https://deno.land/std@0.188.0/encoding/base64.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { query, documentId } = await req.json();
    
    if (!query || !documentId) {
      throw new Error('Query and document ID are required');
    }

    console.log('Processing query:', query, 'for document:', documentId);

    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    // Get document details
    const { data: document, error: docError } = await supabase
      .from('pdf_documents')
      .select('*')
      .eq('id', documentId)
      .single();

    if (docError || !document) {
      console.error('Error fetching document:', docError);
      throw new Error('Document not found');
    }

    // Download the PDF file
    const { data: fileData, error: downloadError } = await supabase
      .storage
      .from('pdfs')
      .download(document.file_path);

    if (downloadError || !fileData) {
      console.error('Error downloading PDF:', downloadError);
      throw new Error('Failed to download PDF');
    }

    // Convert PDF to base64
    const reader = new FileReader();
    const base64Promise = new Promise((resolve) => {
      reader.onload = () => {
        const base64 = reader.result?.toString().split(',')[1];
        resolve(base64);
      };
    });
    reader.readAsDataURL(fileData);
    const base64Data = await base64Promise;

    // Use OpenAI to analyze the PDF and answer the query
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4-vision-preview',
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant specialized in analyzing documents and answering questions about them. 
                     You are currently analyzing a document titled "${document.title}".
                     Provide clear, concise, and accurate answers based on the document content.
                     If you cannot find relevant information in the document to answer the question, 
                     say so clearly instead of making assumptions.`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `The user's question is: ${query}\n\nPlease analyze the PDF document and provide a relevant answer.`
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:application/pdf;base64,${base64Data}`,
                  detail: 'high'
                }
              }
            ]
          }
        ],
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      throw new Error('Failed to analyze document');
    }

    const data = await response.json();
    const answer = data.choices[0].message.content;

    console.log('Generated answer:', answer);

    return new Response(
      JSON.stringify({ answer }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
