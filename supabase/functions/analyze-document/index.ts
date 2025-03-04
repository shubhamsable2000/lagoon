
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { document_id } = await req.json();
    console.log('Processing document:', document_id);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const perplexityKey = Deno.env.get('PERPLEXITY_API_KEY');

    if (!supabaseUrl || !supabaseKey || !perplexityKey) {
      console.error('Missing required environment variables');
      throw new Error('Server configuration error');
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

    console.log('Fetching file:', document.file_path);

    // Get the file from storage
    const { data: fileData, error: storageError } = await supabase.storage
      .from('documents')
      .download(document.file_path);

    if (storageError) {
      console.error('Storage error:', storageError);
      throw new Error('Failed to download file');
    }

    // Convert file to text
    const fileBuffer = await fileData.arrayBuffer();
    const fileText = new TextDecoder().decode(fileBuffer);
    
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
    const perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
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

    if (!perplexityResponse.ok) {
      const errorData = await perplexityResponse.json();
      console.error('Perplexity API error:', errorData);
      throw new Error(`Perplexity API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const perplexityResult = await perplexityResponse.json();
    const analysisText = perplexityResult.choices[0].message.content;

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

    const structureResponse = await fetch('https://api.perplexity.ai/chat/completions', {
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

    if (!structureResponse.ok) {
      const errorData = await structureResponse.json();
      console.error('Structure API error:', errorData);
      throw new Error(`Structure API error: ${errorData.error?.message || 'Unknown error'}`);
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
      analysis = JSON.parse(jsonStr);
      
      console.log('Successfully parsed analysis JSON');
    } catch (parseError) {
      console.error('Error parsing analysis JSON:', parseError);
      throw new Error('Failed to parse analysis result into JSON format');
    }

    console.log('Analysis complete, updating database');

    // Check document status - first check if the document table has the status enum constraint
    const { data: tableInfo, error: tableError } = await supabase
      .from('documents')
      .select('status')
      .limit(1);
    
    if (tableError) {
      console.error('Error checking document table structure:', tableError);
    }

    // Ensure all arrays exist to prevent errors
    analysis.pros = analysis.pros || [];
    analysis.cons = analysis.cons || [];
    analysis.red_flags = analysis.red_flags || [];
    analysis.benefits = analysis.benefits || [];

    // Convert insights array from objects to strings if needed
    const insights = [...analysis.pros, ...analysis.cons, ...analysis.red_flags].map(item => 
      typeof item === 'object' ? JSON.stringify(item) : item
    );
    
    // Update document status and analysis
    const { error: updateError } = await supabase
      .from('documents')
      .update({ 
        status: 'completed',
        summary: analysis.summary || '',
        insights: insights
      })
      .eq('id', document_id);

    if (updateError) {
      console.error('Update error details:', updateError);
      
      // Try a fallback update without insights if there was an error
      const { error: fallbackError } = await supabase
        .from('documents')
        .update({ 
          status: 'completed',
          summary: analysis.summary || ''
        })
        .eq('id', document_id);
        
      if (fallbackError) {
        console.error('Fallback update also failed:', fallbackError);
        throw new Error(`Failed to update document: ${updateError.message}`);
      } else {
        console.log('Completed fallback update without insights');
      }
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
        success: false,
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
