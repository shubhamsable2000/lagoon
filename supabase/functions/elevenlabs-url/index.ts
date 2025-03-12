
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
    // Validate API key
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      console.error('ELEVENLABS_API_KEY is not set');
      throw new Error('ElevenLabs API key is not configured');
    }

    // Parse request body
    const body = await req.json();
    
    // Get voice ID or use default
    const voiceId = body.voiceId || 'EXAVITQu4vr4xnSDxMaL'; // Default to Sarah voice
    const instructions = body.instructions || 'You are Donna, a friendly immigration assistant helping with a video consultation. Be conversational, engaging, and ask follow-up questions. Keep your responses natural and helpful, as if you were speaking to someone in person.';
    
    console.log('Creating connection with voice ID:', voiceId);
    
    // Generate conversation ID
    const conversationId = crypto.randomUUID();
    
    try {
      // Fixed API endpoint - Using V2 endpoint which is the current version
      const response = await fetch("https://api.elevenlabs.io/v2/conversation/start", {
        method: "POST",
        headers: {
          "xi-api-key": elevenLabsApiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          voice_id: voiceId,
          conversation_id: conversationId,
          system_instruction: instructions,
          conversation_mode: "conversational",
          model_id: "eleven_turbo_v2"
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Error from ElevenLabs:', errorData);
        throw new Error(`ElevenLabs API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Connection created successfully', data);
      
      return new Response(
        JSON.stringify({ 
          url: data.connection_url,
          conversationId
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } catch (error) {
      console.error('Error creating ElevenLabs connection:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in elevenlabs-url function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Error creating connection' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
