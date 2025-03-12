
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('Realtime chat function received request:', req.method);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // Upgrade the request to a WebSocket connection
    console.log('Upgrading request to WebSocket');
    const { socket, response } = Deno.upgradeWebSocket(req)

    let perplexityResponse = ''
    let currentSessionId = ''

    socket.onopen = () => {
      console.log('WebSocket connection established')
    }

    socket.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data)
        console.log('Received message:', data.type)

        if (data.type === 'session.create') {
          console.log('Creating session with OpenAI')
          
          try {
            const response = await fetch('https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-10-01', {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
              },
            })

            if (!response.ok) {
              const errorText = await response.text()
              console.error('Failed to create session:', response.status, errorText)
              throw new Error(`Failed to create session: ${response.status} ${errorText}`)
            }

            const sessionData = await response.json()
            currentSessionId = sessionData.session_id
            console.log('Session created with ID:', currentSessionId)
            
            socket.send(JSON.stringify({
              type: 'session.created',
              session_id: currentSessionId
            }))
          } catch (error) {
            console.error('Error creating session:', error)
            socket.send(JSON.stringify({
              type: 'error',
              error: `Failed to create session: ${error.message}`
            }))
          }
        }

        // Handle session configuration
        if (data.type === 'session.update' && currentSessionId) {
          console.log('Updating session configuration')
          
          try {
            await fetch(`https://api.openai.com/v1/realtime/sessions/${currentSessionId}`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                session: data.session
              }),
            })
            
            socket.send(JSON.stringify({
              type: 'session.updated'
            }))
          } catch (error) {
            console.error('Error updating session:', error)
            socket.send(JSON.stringify({
              type: 'error',
              error: `Failed to update session: ${error.message}`
            }))
          }
        }

        // Handle audio data from client
        if (data.type === 'input_audio_buffer.append' && currentSessionId) {
          try {
            await fetch(`https://api.openai.com/v1/realtime/sessions/${currentSessionId}/input_audio_buffer`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                audio: data.audio
              }),
            })
          } catch (error) {
            console.error('Error sending audio data:', error)
          }
        }

        // Handle function calls from OpenAI
        if (data.type === 'response.function_call_arguments.done' && currentSessionId) {
          try {
            console.log('Function call from OpenAI:', data.call_id)
            const args = JSON.parse(data.arguments)
            console.log('Arguments:', args)
            
            // Get information from Perplexity
            console.log('Fetching info from Perplexity')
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
                    content: 'You are an expert in immigration law and procedures. Provide accurate and current information about immigration topics. Be concise and focus on the most important information.'
                  },
                  {
                    role: 'user',
                    content: args.query
                  }
                ],
                temperature: 0.2,
                max_tokens: 800,
              }),
            })

            if (!perplexityResponse.ok) {
              const errorText = await perplexityResponse.text()
              console.error('Failed to get information from Perplexity:', perplexityResponse.status, errorText)
              throw new Error(`Perplexity API error: ${errorText}`)
            }

            const result = await perplexityResponse.json()
            const informationContent = result.choices[0].message.content
            console.log('Perplexity response received', informationContent.substring(0, 100) + '...')
            
            // Send function result back to OpenAI
            await fetch(`https://api.openai.com/v1/realtime/sessions/${currentSessionId}/function_results`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                call_id: data.call_id,
                result: informationContent
              }),
            })
            
            console.log('Sent function result to OpenAI')
          } catch (error) {
            console.error('Error processing function call:', error)
            socket.send(JSON.stringify({
              type: 'error',
              error: `Function call error: ${error.message}`
            }))
          }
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
      // Clean up OpenAI session if needed
      if (currentSessionId) {
        try {
          fetch(`https://api.openai.com/v1/realtime/sessions/${currentSessionId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
            },
          }).catch(err => console.error('Error deleting session:', err))
        } catch (err) {
          console.error('Error in session cleanup:', err)
        }
      }
    }

    return response
  } catch (error) {
    console.error('Error in WebSocket handling:', error)
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
