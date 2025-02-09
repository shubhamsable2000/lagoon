
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import OpenAI from "https://esm.sh/openai@4.20.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to convert array buffer to base64 in chunks
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const uint8Array = new Uint8Array(buffer);
  const chunkSize = 32768; // Process 32KB chunks
  let base64 = '';
  
  for (let i = 0; i < uint8Array.length; i += chunkSize) {
    const chunk = uint8Array.slice(i, i + chunkSize);
    base64 += String.fromCharCode.apply(null, Array.from(chunk));
  }
  
  return btoa(base64);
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

    // Check if the message is requesting the G-28 form
    const isRequestingG28 = message.toLowerCase().includes('g-28') || 
                           message.toLowerCase().includes('download') ||
                           message.toLowerCase().includes('form')

    if (isRequestingG28) {
      try {
        const formResponse = await fetch('https://www.uscis.gov/sites/default/files/document/forms/g-28.pdf')
        if (formResponse.ok) {
          const formData = await formResponse.arrayBuffer()
          const base64Data = arrayBufferToBase64(formData)
          
          return new Response(
            JSON.stringify({
              answer: "I've downloaded the G-28 form for you. You can now access it and fill it out as needed. Would you like me to help you understand any specific sections of the form?",
              fileData: base64Data,
              fileName: 'g-28.pdf'
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          )
        }
      } catch (error) {
        console.error('Error downloading G-28 form:', error)
      }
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
    try {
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

      // Convert audio buffer to base64 using chunked processing
      const arrayBuffer = await speechResponse.arrayBuffer()
      const base64Audio = arrayBufferToBase64(arrayBuffer)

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
      console.error('Error generating speech:', error)
      // If speech generation fails, still return the text response
      return new Response(
        JSON.stringify({
          answer: textResponse,
          audio: null
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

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
