
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { document_id } = await req.json()

    if (!document_id) {
      throw new Error('Document ID is required')
    }

    // Get the document from the database
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('file_path, file_name')
      .eq('id', document_id)
      .single()

    if (docError || !document) {
      throw new Error('Document not found')
    }

    // Download the file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('documents')
      .download(document.file_path)

    if (downloadError) {
      throw new Error('Failed to download document')
    }

    // Convert the file to text
    const text = await fileData.text()

    // Analyze the document with OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a document analysis assistant. Analyze the following document and provide:
            1. A concise summary
            2. Red flags or potential issues
            3. Pros/positive aspects
            4. Cons/negative aspects
            5. A final recommendation`
          },
          { role: 'user', content: text }
        ],
      }),
    })

    if (!response.ok) {
      throw new Error('OpenAI API request failed')
    }

    const aiResponse = await response.json()
    
    if (!aiResponse.choices?.[0]?.message?.content) {
      throw new Error('Failed to analyze document')
    }

    const analysisText = aiResponse.choices[0].message.content

    // Parse the AI response into structured data
    const sections = analysisText.split('\n\n')
    const analysis = {
      summary: sections[0]?.replace(/^Summary:?\s*/i, '').trim(),
      red_flags: sections[1]?.replace(/^Red flags:?\s*/i, '')
        .split('\n')
        .filter(flag => flag.trim())
        .map(flag => flag.replace(/^-\s*/, '')),
      pros: sections[2]?.replace(/^Pros:?\s*/i, '')
        .split('\n')
        .filter(pro => pro.trim())
        .map(pro => pro.replace(/^-\s*/, '')),
      cons: sections[3]?.replace(/^Cons:?\s*/i, '')
        .split('\n')
        .filter(con => con.trim())
        .map(con => con.replace(/^-\s*/, '')),
      recommendation: sections[4]?.replace(/^Recommendation:?\s*/i, '').trim(),
    }

    // Save the text content to the documents table
    const { error: updateError } = await supabase
      .from('documents')
      .update({ 
        text_content: text,
        status: 'completed'
      })
      .eq('id', document_id)

    if (updateError) {
      throw new Error('Failed to update document')
    }

    // Save the analysis to the database
    const { error: analysisError } = await supabase
      .from('document_analysis')
      .insert({
        document_id,
        summary: analysis.summary,
        red_flags: analysis.red_flags,
        pros: analysis.pros,
        cons: analysis.cons,
        recommendation: analysis.recommendation
      })

    if (analysisError) {
      throw new Error('Failed to save analysis')
    }

    return new Response(
      JSON.stringify({ success: true, analysis }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
