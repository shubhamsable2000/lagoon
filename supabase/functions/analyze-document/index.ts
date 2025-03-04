
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import "https://deno.land/x/xhr@0.1.0/mod.ts";

// Simple text extraction approach without pdfjs
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Valid status values based on the database constraint
const VALID_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  ERROR: 'error'
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const reqBody = await req.json();
    const document_id = reqBody.document_id;
    
    if (!document_id) {
      throw new Error('document_id is required');
    }
    
    console.log('Processing document:', document_id);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing required Supabase environment variables');
      throw new Error('Server configuration error: Missing Supabase environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get document from database
    const { data: document, error: dbError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', document_id)
      .maybeSingle();

    if (dbError) {
      console.error('Database error:', dbError);
      throw new Error(`Failed to fetch document: ${dbError.message}`);
    }

    if (!document) {
      throw new Error('Document not found');
    }

    console.log('Fetching file:', document.file_path);

    // Update document status to processing
    const { error: statusUpdateError } = await supabase
      .from('documents')
      .update({ 
        status: VALID_STATUSES.PROCESSING,
        text_extraction_error: null // Clear any previous errors
      })
      .eq('id', document_id);
        
    if (statusUpdateError) {
      console.error('Error updating document status to processing:', statusUpdateError);
      throw new Error(`Failed to update document status: ${statusUpdateError.message}`);
    }
    
    console.log('Updated document status to processing');

    // Get the file from storage
    const { data: fileData, error: storageError } = await supabase.storage
      .from('documents')
      .download(document.file_path);

    if (storageError) {
      console.error('Storage error:', storageError);
      
      // Update status to error before throwing
      await supabase
        .from('documents')
        .update({ 
          status: VALID_STATUSES.ERROR,
          text_extraction_error: `Failed to download file: ${storageError.message}`
        })
        .eq('id', document_id);
      
      throw new Error(`Failed to download file: ${storageError.message}`);
    }

    // Extract text using a simpler approach instead of PDF.js
    let fileText = '';
    try {
      console.log('Starting basic text extraction...');
      
      // For PDF files, we'll just use a basic text decoder
      // This won't be as good as PDF.js for PDFs but should work for basic text extraction
      fileText = new TextDecoder().decode(await fileData.arrayBuffer());
      
      // Sanitize the text to remove problematic Unicode characters
      fileText = fileText.replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/g, '');
      
      console.log(`Text extraction complete: ${fileText.length} characters extracted`);
      
    } catch (textError) {
      console.error('Text extraction error:', textError);
      
      // Update status to error
      await supabase
        .from('documents')
        .update({ 
          status: VALID_STATUSES.ERROR,
          text_extraction_error: 'Failed to extract text from the document: ' + textError.message
        })
        .eq('id', document_id);
        
      throw new Error('Failed to extract text from the document');
    }
    
    if (!fileText || fileText.trim().length === 0) {
      // Update status to error
      await supabase
        .from('documents')
        .update({ 
          status: VALID_STATUSES.ERROR,
          text_extraction_error: 'No text content extracted from document'
        })
        .eq('id', document_id);
        
      throw new Error('Failed to extract text from the document');
    }
    
    // Save extracted text to the document record - sanitize before saving
    try {
      const { error: updateError } = await supabase
        .from('documents')
        .update({ 
          text_content: fileText,
          status: VALID_STATUSES.COMPLETED,
          summary: "Text extraction successful.",
          text_extraction_error: null
        })
        .eq('id', document_id);
      
      if (updateError) {
        console.error('Error saving extracted text:', updateError);
        throw new Error(`Failed to save extracted text: ${updateError.message}`);
      }
      
      console.log('Successfully saved extracted text to document record');
    } catch (updateError) {
      console.error('Exception saving extracted text:', updateError);
      
      // If update fails, try to update just the status to error
      await supabase
        .from('documents')
        .update({ 
          status: VALID_STATUSES.ERROR,
          text_extraction_error: updateError.message || 'Unknown error saving text'
        })
        .eq('id', document_id);
        
      throw new Error(`Database exception while updating document: ${updateError.message}`);
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Text extracted successfully",
        text_length: fileText.length,
        excerpt: fileText.substring(0, 200) + "..." // Just a short excerpt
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
    
    // Try to update document status to 'error' if document_id is available
    try {
      const reqBody = await req.clone().json();
      const document_id = reqBody.document_id;
      
      if (document_id) {
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
        
        if (supabaseUrl && supabaseKey) {
          const supabase = createClient(supabaseUrl, supabaseKey);
          
          console.log(`Updating document ${document_id} status to error`);
          
          await supabase
            .from('documents')
            .update({ 
              status: VALID_STATUSES.ERROR,
              text_extraction_error: error.message || 'Unknown error'
            })
            .eq('id', document_id);
        }
      }
    } catch (updateError) {
      console.error('Failed to update document status to error:', updateError);
    }
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'An unexpected error occurred',
        details: error.toString()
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
