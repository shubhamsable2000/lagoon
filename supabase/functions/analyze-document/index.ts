
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import "https://deno.land/x/xhr@0.1.0/mod.ts";

// Import pdfjs from npm via ESM.sh which is Deno-compatible
import * as pdfjs from 'https://esm.sh/pdfjs-dist@3.11.174/build/pdf.min.js';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Valid status values based on the database constraint
// These MUST match exactly what's defined in the database constraint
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
    const perplexityKey = Deno.env.get('PERPLEXITY_API_KEY');

    if (!supabaseUrl || !supabaseKey) {
      console.error('Missing required Supabase environment variables');
      throw new Error('Server configuration error: Missing Supabase environment variables');
    }

    if (!perplexityKey) {
      console.error('Missing Perplexity API key');
      throw new Error('Server configuration error: Missing PERPLEXITY_API_KEY in Edge Function secrets');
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

    // First, update document status to processing
    try {
      const { error: statusUpdateError } = await supabase
        .from('documents')
        .update({ status: VALID_STATUSES.PROCESSING })
        .eq('id', document_id);
        
      if (statusUpdateError) {
        console.error('Error updating document status to processing:', statusUpdateError);
        // Continue with the process despite the error
      } else {
        console.log('Updated document status to processing');
      }
    } catch (statusUpdateError) {
      console.error('Exception updating document status:', statusUpdateError);
      // Continue with the process despite the error
    }

    // Get the file from storage
    const { data: fileData, error: storageError } = await supabase.storage
      .from('documents')
      .download(document.file_path);

    if (storageError) {
      console.error('Storage error:', storageError);
      throw new Error(`Failed to download file: ${storageError.message}`);
    }

    // Extract text from PDF using PDF.js
    let fileText = '';
    try {
      console.log('Starting PDF text extraction...');
      
      // Initialize PDF.js worker
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://esm.sh/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
      
      // Convert file to ArrayBuffer
      const fileBuffer = await fileData.arrayBuffer();
      
      // Load the PDF document
      const pdfDocument = await pdfjs.getDocument({ data: fileBuffer }).promise;
      console.log(`PDF loaded with ${pdfDocument.numPages} pages`);
      
      // Extract text from each page
      const textContent = [];
      for (let i = 1; i <= pdfDocument.numPages; i++) {
        console.log(`Processing page ${i}...`);
        const page = await pdfDocument.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(item => item.str).join(' ');
        textContent.push(pageText);
      }
      
      fileText = textContent.join('\n\n');
      console.log(`PDF text extraction complete: ${fileText.length} characters extracted`);
      
      // Save extracted text to the document record
      try {
        const { error: updateError } = await supabase
          .from('documents')
          .update({ text_content: fileText })
          .eq('id', document_id);
        
        if (updateError) {
          console.error('Error saving extracted text:', updateError);
          // Continue despite the error
        } else {
          console.log('Saved extracted text to document record');
        }
      } catch (updateError) {
        console.error('Exception saving extracted text:', updateError);
        // Continue despite the error
      }
      
    } catch (pdfError) {
      console.error('PDF parsing error:', pdfError);
      
      // Fallback to basic text extraction if PDF parsing fails
      console.log('Falling back to basic text extraction...');
      fileText = new TextDecoder().decode(await fileData.arrayBuffer());
      console.log(`Fallback text extraction complete: ${fileText.length} characters extracted`);
    }
    
    if (!fileText || fileText.trim().length === 0) {
      throw new Error('Failed to extract text from the document');
    }
    
    // Prepare a prompt for Perplexity API to analyze the job document
    const prompt = `
You're a professional employment contract and offer letter analyzer. Analyze the following document and provide:

1. A brief summary of the document (is it an offer letter, employment contract, etc)
2. Key highlights about the position (job title, company, location, etc)
3. Compensation details (salary, bonuses, equity, etc)
4. Benefits mentioned (healthcare, retirement, etc)
5. Important dates (start date, offer expiration)
6. Red flags or concerning terms
7. Positive aspects of the offer
8. Negative aspects of the offer
9. Legal concerns or obligations
10. A final recommendation

Here's the document:
${fileText}
`;

    console.log('Analyzing document with Perplexity...');

    // Call Perplexity API
    let perplexityResponse;
    try {
      perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${perplexityKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-sonar-small-128k-online',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.2,
          max_tokens: 4000,
          frequency_penalty: 1,
          presence_penalty: 0
        }),
      });
    } catch (fetchError) {
      console.error('Perplexity API fetch error:', fetchError);
      throw new Error(`Failed to connect to Perplexity API: ${fetchError.message}`);
    }

    if (!perplexityResponse.ok) {
      const errorText = await perplexityResponse.text();
      console.error('Perplexity API error response:', perplexityResponse.status, errorText);
      throw new Error(`Perplexity API returned error ${perplexityResponse.status}: ${errorText}`);
    }

    const perplexityResult = await perplexityResponse.json();
    const analysisText = perplexityResult.choices?.[0]?.message?.content;
    
    if (!analysisText) {
      console.error('Perplexity returned invalid response format:', perplexityResult);
      throw new Error('Invalid response format from Perplexity API');
    }

    console.log('Parsing analysis result...');

    // Make a second call to structure the response in JSON format
    const structurePrompt = `
Convert the following document analysis into a structured JSON object with the following format:
{
  "summary": "A concise summary of the document",
  "red_flags": ["List of potential issues or concerns"],
  "pros": ["List of positive aspects"],
  "cons": ["List of negative aspects"],
  "recommendation": "Your professional recommendation",
  "compensation": {
    "salary": "Salary information",
    "bonuses": "Bonus information",
    "equity": "Equity information"
  },
  "benefits": ["List of benefits"],
  "key_dates": {
    "start_date": "Start date if specified",
    "offer_expiration": "Offer expiration date if specified"
  },
  "position_details": {
    "job_title": "Job title",
    "company": "Company name",
    "location": "Job location"
  }
}

Here's the analysis to convert:
${analysisText}
`;

    let structureResponse;
    try {
      structureResponse = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${perplexityKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-sonar-small-128k-online',
          messages: [
            {
              role: 'user',
              content: structurePrompt
            }
          ],
          temperature: 0.1,
          max_tokens: 4000
        }),
      });
    } catch (fetchError) {
      console.error('Structure API fetch error:', fetchError);
      throw new Error(`Failed to structure analysis: ${fetchError.message}`);
    }

    if (!structureResponse.ok) {
      const errorText = await structureResponse.text();
      console.error('Structure API error response:', structureResponse.status, errorText);
      throw new Error(`Structure API returned error ${structureResponse.status}: ${errorText}`);
    }

    const structureResult = await structureResponse.json();
    let analysis;
    
    try {
      // Try to parse the JSON from the response
      const responseText = structureResult.choices[0].message.content;
      // Extract JSON if it's wrapped in ```json and ```
      const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/) || 
                        responseText.match(/```\n([\s\S]*?)\n```/) ||
                        [null, responseText];
      
      const jsonStr = jsonMatch[1] || responseText;
      console.log('Attempting to parse JSON:', jsonStr.substring(0, 200) + '...');
      analysis = JSON.parse(jsonStr);
      
      console.log('Successfully parsed analysis JSON');
    } catch (parseError) {
      console.error('Error parsing analysis JSON:', parseError);
      console.error('Response content:', structureResult.choices[0].message.content);
      throw new Error(`Failed to parse analysis result into JSON format: ${parseError.message}`);
    }

    console.log('Analysis complete, updating database');

    // Ensure all arrays exist to prevent errors
    analysis.pros = analysis.pros || [];
    analysis.cons = analysis.cons || [];
    analysis.red_flags = analysis.red_flags || [];
    analysis.benefits = analysis.benefits || [];

    // Convert array items to strings if they're objects
    const sanitizeArray = (arr) => arr.map(item => 
      typeof item === 'object' ? JSON.stringify(item) : String(item)
    );

    // Convert insights array from objects to strings if needed
    const insights = [
      ...sanitizeArray(analysis.pros), 
      ...sanitizeArray(analysis.cons), 
      ...sanitizeArray(analysis.red_flags)
    ];
    
    // Update document status and analysis
    try {
      const { error: updateError } = await supabase
        .from('documents')
        .update({ 
          status: VALID_STATUSES.COMPLETED,
          summary: analysis.summary || '',
          insights: insights
        })
        .eq('id', document_id);

      if (updateError) {
        console.error('Update error details:', updateError);
        
        // Try a fallback update without insights if there was an error
        try {
          const { error: fallbackError } = await supabase
            .from('documents')
            .update({ 
              status: VALID_STATUSES.COMPLETED,
              summary: analysis.summary || ''
            })
            .eq('id', document_id);
            
          if (fallbackError) {
            console.error('Fallback update also failed:', fallbackError);
            throw new Error(`Failed to update document: ${fallbackError.message}`);
          } else {
            console.log('Completed fallback update without insights');
          }
        } catch (fallbackErr) {
          console.error('Error during fallback update:', fallbackErr);
          throw new Error(`Failed to update document status: ${fallbackErr.message}`);
        }
      } else {
        console.log('Successfully updated document with analysis');
      }
    } catch (updateErr) {
      console.error('Exception during document update:', updateErr);
      throw new Error(`Database exception while updating document: ${updateErr.message}`);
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
