
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse request body
    const body = await req.json();
    
    // Get voice ID or use default
    const voiceId = body.voiceId || 'EXAVITQu4vr4xnSDxMaL'; // Default to Sarah voice
    
    // Use environment variables for agent ID and API key
    const agentId = Deno.env.get('ELEVENLABS_AGENT_ID') || '';
    const apiKey = Deno.env.get('ELEVENLABS_API_KEY');
    const instructions = body.instructions || 'You are Donna, a friendly immigration assistant helping with a video consultation. Be conversational, engaging, and ask follow-up questions. Keep your responses natural and helpful, as if you were speaking to someone in person.';
    
    // Validate API key
    if (!apiKey) {
      console.error('ELEVENLABS_API_KEY is not set');
      throw new Error('ElevenLabs API key is not configured');
    }
    
    console.log('Creating connection with voice ID:', voiceId);
    console.log('Agent ID configured:', agentId ? 'Yes' : 'No');
    
    // Generate conversation ID
    const conversationId = crypto.randomUUID();
    
    // Check if we should use agent or voice
    if (agentId) {
      console.log('Using agent ID:', agentId);
      
      // Get the signed URL from ElevenLabs for agent
      try {
        // Make the request with more detailed logging
        console.log(`Making request to ElevenLabs API: https://api.elevenlabs.io/v1/conversation/get_signed_url?agent_id=${agentId}`);
        
        const response = await fetch(`https://api.elevenlabs.io/v1/conversation/get_signed_url?agent_id=${agentId}`, {
          headers: {
            "xi-api-key": apiKey,
          },
        });
        
        console.log('ElevenLabs API response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error from ElevenLabs:', errorText);
          throw new Error(`ElevenLabs API error: ${response.status} ${response.statusText} - ${errorText}`);
        }
        
        const data = await response.json();
        console.log('Connection created successfully', {
          conversation_id: data.conversation_id,
          has_url: !!data.signed_url
        });
        
        if (!data.signed_url) {
          throw new Error('No valid connection URL received from ElevenLabs API');
        }
        
        return new Response(
          JSON.stringify({ 
            url: data.signed_url,
            conversationId: data.conversation_id || conversationId
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      } catch (error) {
        console.error('Error creating ElevenLabs agent connection:', error);
        throw error;
      }
    } else {
      // Use voice stream-input instead of agent
      try {
        const requestBody = {
          voice_id: voiceId,
          model_id: "eleven_turbo_v2"
        };
        
        console.log('Making request to ElevenLabs API for stream-input with voice ID:', voiceId);
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream-input`, {
          method: "POST",
          headers: {
            "xi-api-key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });
        
        console.log('ElevenLabs API response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Error from ElevenLabs:', errorText);
          throw new Error(`ElevenLabs API error: ${response.status} ${response.statusText} - ${errorText}`);
        }
        
        const data = await response.json();
        console.log('Connection created successfully', {
          connection_id: data.connection_id,
          has_url: !!data.connection_url
        });
        
        if (!data.connection_id || !data.connection_url) {
          throw new Error('No valid connection data received from ElevenLabs API');
        }
        
        return new Response(
          JSON.stringify({ 
            url: data.connection_url,
            conversationId: data.connection_id 
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      } catch (error) {
        console.error('Error creating ElevenLabs connection:', error);
        throw error;
      }
    }
  } catch (error) {
    console.error('Error in elevenlabs-url function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Error creating connection',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
