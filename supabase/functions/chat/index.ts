
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import OpenAI from "https://esm.sh/openai@4.20.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Helper function to convert array buffer to base64 in smaller chunks
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const uint8Array = new Uint8Array(buffer);
  const chunkSize = 16384; // Process in smaller 16KB chunks
  let base64 = '';
  
  for (let i = 0; i < uint8Array.length; i += chunkSize) {
    const chunk = uint8Array.slice(i, i + chunkSize);
    const binary = String.fromCharCode(...Array.from(chunk));
    base64 += binary;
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

    // First check if it's a form request
    const isRequestingG28 = message.toLowerCase().includes('g-28') || 
                           message.toLowerCase().includes('download') ||
                           message.toLowerCase().includes('form')

    if (isRequestingG28) {
      console.log('Processing G-28 form request')
      try {
        const formResponse = await fetch('https://www.uscis.gov/sites/default/files/document/forms/g-28.pdf')
        if (!formResponse.ok) {
          throw new Error('Failed to download form')
        }

        const formData = await formResponse.arrayBuffer()
        const base64Data = arrayBufferToBase64(formData)
        
        console.log('Form downloaded successfully')

        // Initialize OpenAI for the confirmation message
        const openai = new OpenAI({
          apiKey: Deno.env.get('OPENAI_API_KEY')
        })

        const confirmationResponse = await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            {
              role: "system",
              content: "You are Donna, a friendly AI assistant. You have just downloaded the G-28 form for the user."
            },
            { 
              role: "user", 
              content: "Confirm that you've downloaded the form and ask if they need help understanding any sections." 
            }
          ]
        })

        const textResponse = confirmationResponse.choices[0]?.message?.content || 
                           "I've downloaded the G-28 form for you. Would you like me to help you understand any specific sections?"

        // Try to generate speech for the confirmation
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

          if (speechResponse.ok) {
            const audioBuffer = await speechResponse.arrayBuffer()
            const base64Audio = arrayBufferToBase64(audioBuffer)

            return new Response(
              JSON.stringify({
                answer: textResponse,
                fileData: base64Data,
                fileName: 'g-28.pdf',
                audio: base64Audio
              }),
              { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            )
          }
        } catch (audioError) {
          console.error('Error generating speech for form confirmation:', audioError)
        }

        // Return response without audio if speech generation failed
        return new Response(
          JSON.stringify({
            answer: textResponse,
            fileData: base64Data,
            fileName: 'g-28.pdf',
            audio: null
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      } catch (formError) {
        console.error('Error downloading G-28 form:', formError)
        throw new Error('Failed to download the G-28 form. Please try again.')
      }
    }

    // Regular chat flow if not requesting form
    const openai = new OpenAI({
      apiKey: Deno.env.get('OPENAI_API_KEY')
    })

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

    // Try to generate speech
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

      if (speechResponse.ok) {
        const audioBuffer = await speechResponse.arrayBuffer()
        const base64Audio = arrayBufferToBase64(audioBuffer)

        return new Response(
          JSON.stringify({
            answer: textResponse,
            audio: base64Audio
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    } catch (audioError) {
      console.error('Error generating speech:', audioError)
    }

    // Return response without audio if speech generation failed
    return new Response(
      JSON.stringify({
        answer: textResponse,
        audio: null
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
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

