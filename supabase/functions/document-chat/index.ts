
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
    console.log('Received request with params:', { message, documentId, userId })

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // First, let's verify the document exists
    const { data: documentCheck, error: documentCheckError } = await supabaseClient
      .from('documents')
      .select('id, status')
      .eq('id', documentId)
      .maybeSingle()

    if (documentCheckError) {
      console.error('Error checking document:', documentCheckError)
      throw new Error('Failed to verify document existence')
    }

    if (!documentCheck) {
      console.error('Document not found:', documentId)
      throw new Error(`Document with ID ${documentId} not found`)
    }

    if (documentCheck.status === 'pending') {
      throw new Error('Document is still being processed. Please wait a moment and try again.')
    }

    // Fetch user profile information
    const { data: userProfile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (profileError) {
      console.error('Error fetching user profile:', profileError)
      throw profileError
    }
    if (!userProfile) {
      console.error('User profile not found:', userId)
      throw new Error('User profile not found')
    }
    
    console.log('Retrieved user profile:', userProfile)

    // Fetch the document content and summary
    const [documentResult, summaryResult] = await Promise.all([
      supabaseClient
        .from('documents')
        .select('text_content, document_type, document_category')
        .eq('id', documentId)
        .maybeSingle(),
      supabaseClient
        .from('document_summaries')
        .select('*')
        .eq('document_id', documentId)
        .maybeSingle()
    ])

    if (documentResult.error) {
      console.error('Error fetching document:', documentResult.error)
      throw documentResult.error
    }
    if (summaryResult.error) {
      console.error('Error fetching summary:', summaryResult.error)
      throw summaryResult.error
    }

    console.log('Document result:', {
      hasData: !!documentResult.data,
      textContentExists: !!documentResult.data?.text_content,
      documentType: documentResult.data?.document_type,
      documentCategory: documentResult.data?.document_category
    })

    if (!documentResult.data) {
      throw new Error(`No document data found for ID ${documentId}`)
    }

    if (!documentResult.data.text_content) {
      throw new Error(`Document found but text_content is empty for ID ${documentId}`)
    }

    // Build the context for OpenAI with enhanced document understanding
    const systemContent = `You are a precise immigration document analysis assistant specializing in document type: ${documentResult.data.document_type || 'general'}.
    The user asking the question has a ${userProfile.visa_status} visa and is from ${userProfile.country_of_origin}.
    
    Your task is to:
    1. Analyze the following document content carefully
    2. Provide accurate, specific answers based ONLY on the document's content
    3. Consider the user's immigration status for context
    4. When applicable, cite specific sections or quotes from the document
    5. Keep responses focused and concise
    
    Document Content:
    ${documentResult.data.text_content}
    
    Document Summary: ${summaryResult.data?.summary || 'No summary available'}
    Key Points: ${summaryResult.data?.key_points?.join(', ') || 'No key points available'}
    
    Remember:
    - Only answer based on information present in the document
    - If you cannot find specific information in the document to answer the question, clearly state that you cannot find relevant information in the document to answer their specific question
    - Stay focused on the specific question asked
    - Consider how the information relates to the user's ${userProfile.visa_status} visa status`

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
        model: "gpt-4",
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
        temperature: 0.3,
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

    // Update the "Thinking..." message with the actual response
    const { error: updateError } = await supabaseClient
      .from('document_chats')
      .update({
        message: generatedResponse,
        is_typing: false
      })
      .eq('document_id', documentId)
      .eq('is_typing', true)
      .eq('is_ai', true)

    if (updateError) {
      console.error('Error updating chat message:', updateError)
      throw updateError
    }

    return new Response(
      JSON.stringify({ response: generatedResponse }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: error instanceof Error ? error.stack : undefined
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
