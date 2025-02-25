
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

    const { documentId } = await req.json()

    if (!documentId) {
      throw new Error('Document ID is required')
    }

    // Get the document from the database
    const { data: document, error: docError } = await supabase
      .from('documents')
      .select('text_content')
      .eq('id', documentId)
      .single()

    if (docError || !document) {
      throw new Error('Document not found')
    }

    // Analyze the document with OpenAI
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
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
          { role: 'user', content: document.text_content }
        ],
      }),
    })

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

    // Save the analysis to the database
    const { error: analysisError } = await supabase
      .from('document_analysis')
      .insert({
        document_id: documentId,
        ...analysis
      })

    if (analysisError) {
      throw new Error('Failed to save analysis')
    }

    // Update document status
    const { error: updateError } = await supabase
      .from('documents')
      .update({ status: 'completed' })
      .eq('id', documentId)

    if (updateError) {
      throw new Error('Failed to update document status')
    }

    return new Response(
      JSON.stringify({ success: true, analysis }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error:', error.message)
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
