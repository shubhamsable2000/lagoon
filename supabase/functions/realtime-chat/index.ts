
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  // Upgrade the request to a WebSocket connection
  const { socket, response } = Deno.upgradeWebSocket(req)

  let perplexityResponse = ''
  let currentSessionId = ''

  socket.onopen = () => {
    console.log('WebSocket connection established')
  }

  socket.onmessage = async (event) => {
    try {
      const data = JSON.parse(event.data)
      console.log('Received message:', data)

      if (data.type === 'session.create') {
        const response = await fetch('https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-10-01', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
          },
        })

        if (!response.ok) {
          throw new Error('Failed to create session')
        }

        const sessionData = await response.json()
        currentSessionId = sessionData.session_id
        
        socket.send(JSON.stringify({
          type: 'session.created',
          session_id: currentSessionId
        }))

        // Send session configuration after session is created
        socket.send(JSON.stringify({
          type: 'session.update',
          session: {
            modalities: ['text', 'audio'],
            instructions: "You are Donna, a friendly and knowledgeable immigration legal assistant. Help users with immigration-related questions and engage in natural conversation. Your knowledge cutoff is 2023-10.",
            voice: "alloy",
            input_audio_format: "pcm16",
            output_audio_format: "pcm16",
            input_audio_transcription: {
              model: "whisper-1"
            },
            turn_detection: {
              type: "server_vad",
              threshold: 0.5,
              prefix_padding_ms: 300,
              silence_duration_ms: 1000
            },
            tools: [
              {
                type: "function",
                name: "get_information",
                description: "Get relevant immigration information for a query",
                parameters: {
                  type: "object",
                  properties: {
                    query: { type: "string" }
                  },
                  required: ["query"]
                }
              }
            ],
            tool_choice: "auto",
            temperature: 0.8,
            max_response_output_tokens: 400
          }
        }))
      }

      // Handle audio data from client
      if (data.type === 'input_audio_buffer.append') {
        const audioData = data.audio
        // Forward audio data to OpenAI realtime API
        socket.send(JSON.stringify({
          type: 'input_audio_buffer.append',
          audio: audioData
        }))
      }

      // Handle function calls from OpenAI
      if (data.type === 'response.function_call_arguments.done') {
        const args = JSON.parse(data.arguments)
        
        // Get information from Perplexity
        const perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('PERPLEXITY_API_KEY')}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'llama-3.1-sonar-small-128k-online',
            messages: [
              {
                role: 'system',
                content: 'You are an expert in immigration law and procedures. Provide accurate and current information.'
              },
              {
                role: 'user',
                content: args.query
              }
            ],
            temperature: 0.2,
          }),
        })

        if (!perplexityResponse.ok) {
          throw new Error('Failed to get information from Perplexity')
        }

        const result = await perplexityResponse.json()
        
        // Send function result back to OpenAI
        socket.send(JSON.stringify({
          type: 'response.function_call_result',
          call_id: data.call_id,
          result: result.choices[0].message.content
        }))
      }
    } catch (error) {
      console.error('Error in WebSocket message handler:', error)
      socket.send(JSON.stringify({
        type: 'error',
        error: error.message
      }))
    }
  }

  socket.onerror = (e) => {
    console.error('WebSocket error:', e)
  }

  socket.onclose = () => {
    console.log('WebSocket connection closed')
  }

  return response
})
