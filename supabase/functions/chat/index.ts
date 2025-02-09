
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
import OpenAI from "https://esm.sh/openai@4.20.1"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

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
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { message, userProfile } = await req.json()
    
    console.log('Received request:', { message, userProfile })

    if (!message) {
      throw new Error('Message is required')
    }

    const openai = new OpenAI({
      apiKey: Deno.env.get('OPENAI_API_KEY')
    })

    const isRequestingG28 = message.toLowerCase().includes('g-28') || 
                           message.toLowerCase().includes('download') ||
                           message.toLowerCase().includes('form')

    if (isRequestingG28) {
      console.log('Processing G-28 form request')
      
      // First download the form
      const formResponse = await fetch('https://www.uscis.gov/sites/default/files/document/forms/g-28.pdf')
      if (!formResponse.ok) {
        throw new Error('Failed to download form')
      }

      const formData = await formResponse.arrayBuffer()
      const base64Data = arrayBufferToBase64(formData)

      // Generate assistance message for form filling
      const assistanceResponse = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are Donna, a friendly immigration assistant. You're helping the user fill out Form G-28 (Notice of Entry of Appearance as Attorney or Accredited Representative). 
            Break down the form sections and guide the user through filling it out step by step.
            Focus on one section at a time and be clear about what information is needed.`
          },
          {
            role: "user",
            content: "I need help filling out the G-28 form. Can you guide me through it?"
          }
        ]
      })

      const textResponse = assistanceResponse.choices[0]?.message?.content || 
        "I've downloaded Form G-28 for you and I'll help you fill it out. Let's go through it section by section. " +
        "First, let's start with Part 1 - Information About Attorney or Accredited Representative. " +
        "Would you like me to explain what information is needed for this section?"

      // Generate speech for the assistance message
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
        console.error('Error generating speech:', audioError)
      }

      // Return response without audio if speech generation failed
      return new Response(
        JSON.stringify({
          answer: textResponse,
          fileData: base64Data,
          fileName: 'g-28.pdf'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Regular chat flow for form filling guidance
    const messages = [
      {
        role: "system",
        content: `You are Donna, a friendly immigration assistant helping users fill out USCIS forms.
                 If the user asks about specific form sections, provide clear explanations about what information is needed and how to fill it out correctly.
                 ${userProfile ? `The user has a ${userProfile.visa_status} visa and is from ${userProfile.country_of_origin}.` : ''}`
      },
      { role: "user", content: message }
    ]

    const chatResponse = await openai.chat.completions.create({
      model: "gpt-4",
      messages
    })

    const textResponse = chatResponse.choices[0]?.message?.content || 
      "I'll help guide you through filling out the form. What specific section would you like help with?"

    // Generate speech for the response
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
        answer: textResponse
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
