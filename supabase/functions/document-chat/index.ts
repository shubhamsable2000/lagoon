
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders
    })
  }

  try {
    const { message, documentId, userId } = await req.json()
    console.log('Received request:', { message, documentId, userId })

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Fetch user profile information
    const { data: userProfile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (profileError) throw profileError
    if (!userProfile) throw new Error('User profile not found')
    
    console.log('User profile:', userProfile)

    // Fetch the document content and summary
    const [documentResult, summaryResult] = await Promise.all([
      supabaseClient
        .from('documents')
        .select('text_content')
        .eq('id', documentId)
        .maybeSingle(),
      supabaseClient
        .from('document_summaries')
        .select('*')
        .eq('document_id', documentId)
        .maybeSingle()
    ])

    if (documentResult.error) throw documentResult.error
    if (summaryResult.error) throw summaryResult.error

    console.log('Document content:', documentResult.data)
    console.log('Document summary:', summaryResult.data)

    // Build the context for OpenAI
    const systemContent = `You are an AI assistant helping with document analysis. 
                     The user asking the question has a ${userProfile.visa_status} visa and is from ${userProfile.country_of_origin}.
                     When answering, consider their immigration status and provide relevant context based on their visa type.
                     
                     ${summaryResult.data ? `
                     Here's the document summary: ${summaryResult.data.summary}
                     Key points: ${summaryResult.data.key_points.join(', ')}` : 
                     'The document summary is still being processed.'
                     }
                     
                     ${documentResult.data?.text_content ? `
                     Here's the relevant document content: ${documentResult.data.text_content}` :
                     'The document content is still being processed.'
                     }
                     
                     Answer questions based on this context and tailor your responses to be relevant to their visa status.
                     Keep your responses clear, concise, and focused on the user's immigration context.
                     When possible, refer to specific parts of the document content to support your answers.`

    // Use OpenAI to generate a response
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured')
    }

    console.log('Sending request to OpenAI')

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // Fixed: Changed from incorrect "gpt-4o" to "gpt-4o-mini"
        messages: [
          {
            role: "system",
            content: systemContent
          },
          {
            role: "user",
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('OpenAI API error:', response.status, errorText)
      throw new Error(`OpenAI API error: ${response.status} - ${errorText}`)
    }

    const aiResponse = await response.json()
    console.log('Received OpenAI response:', aiResponse)
    
    const generatedResponse = aiResponse.choices[0].message.content

    return new Response(
      JSON.stringify({ response: generatedResponse }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

