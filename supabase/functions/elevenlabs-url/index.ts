
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const apiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!apiKey) {
      console.error('ELEVENLABS_API_KEY environment variable is not set');
      throw new Error('ELEVENLABS_API_KEY environment variable is not set');
    }

    // Parse request
    const body = await req.json();
    const { text, voice_id } = body;
    
    console.log('Request received in elevenlabs-url:', { 
      hasText: !!text, 
      textLength: text?.length,
      voiceId: voice_id || 'default not provided' 
    });

    // Validate request
    if (!text) {
      console.error('Text is required');
      throw new Error('Text is required');
    }

    // Default voice ID if not provided
    const voiceId = voice_id || 'EXAVITQu4vr4xnSDxMaL';
    console.log(`Using voice ID: ${voiceId}`);

    // Make request to ElevenLabs
    console.log(`Sending request to ElevenLabs API for voice ${voiceId}`);
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', errorText, 'Status:', response.status);
      throw new Error(`ElevenLabs API error: ${errorText} (Status: ${response.status})`);
    }

    console.log('Received successful response from ElevenLabs');
    
    // Get binary audio data
    const audioData = await response.arrayBuffer();
    console.log('Audio data length:', audioData.byteLength);
    
    if (audioData.byteLength === 0) {
      console.error('Received empty audio data from ElevenLabs');
      throw new Error('Received empty audio data from ElevenLabs');
    }
    
    // Convert to base64
    const base64 = btoa(String.fromCharCode(...new Uint8Array(audioData)));
    console.log('Base64 conversion completed, length:', base64.length);

    // Return base64 encoded audio data
    return new Response(
      JSON.stringify({ 
        audio_data: base64
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error) {
    console.error('Error in elevenlabs-url function:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});
