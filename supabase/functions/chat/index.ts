
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import OpenAI from "https://esm.sh/openai@4.20.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { message, userProfile } = await req.json()
    
    console.log('Received request:', { message, userProfile })

    if (!message) {
      throw new Error('Message is required')
    }

    // Initialize OpenAI
    const openai = new OpenAI({
      apiKey: Deno.env.get('OPENAI_API_KEY')
    })

    // 1. Generate text response with ChatGPT
    const chatResponse = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are Donna, a friendly AI assistant. Be concise but helpful.
                   ${userProfile ? `The user has a ${userProfile.visa_status} visa and is from ${userProfile.country_of_origin}.` : ''}`
        },
        { role: "user", content: message }
      ]
    })

    if (!chatResponse.choices[0]?.message?.content) {
      throw new Error('No response generated')
    }

    const textResponse = chatResponse.choices[0].message.content

    // 2. Convert text to speech
    const speechResponse = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'tts-1',
        input: textResponse,
        voice: 'alloy',
        response_format: 'mp3',
      }),
    })

    if (!speechResponse.ok) {
      throw new Error('Failed to generate speech')
    }

    // Convert audio buffer to base64
    const arrayBuffer = await speechResponse.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    const base64Audio = btoa(String.fromCharCode.apply(null, uint8Array))

    return new Response(
      JSON.stringify({
        answer: textResponse,
        audio: base64Audio
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (error) {
    console.error('Error in chat function:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An error occurred',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
