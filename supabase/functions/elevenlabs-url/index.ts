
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
    // Get ElevenLabs API key from environment
    const apiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!apiKey) {
      console.error('ELEVENLABS_API_KEY is not set');
      throw new Error('ElevenLabs API key is not configured');
    }

    console.log('Using ElevenLabs API key (first 4 chars):', apiKey.substring(0, 4) + '...');

    // Parse the request to get the voice ID and text
    let voiceId = 'EXAVITQu4vr4xnSDxMaL'; // Default voice
    let text = "Hello, I'm Donna, your virtual assistant. How can I help you today?";
    
    try {
      if (req.method === 'POST') {
        const body = await req.json();
        if (body.voice_id) {
          voiceId = body.voice_id;
          console.log('Using custom voice ID:', voiceId);
        }
        if (body.text) {
          text = body.text;
        }
      }
    } catch (e) {
      console.log('No body provided or error parsing it, using defaults');
    }

    // Use the specified or default voice ID
    console.log(`Making request to ElevenLabs with voice ID: ${voiceId}`);
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream?optimize_streaming_latency=4`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          model_id: "eleven_monolingual_v1",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75
          }
        }),
      }
    );

    const responseText = await response.text();
    console.log('ElevenLabs response status:', response.status);
    console.log('ElevenLabs response headers:', JSON.stringify(Object.fromEntries([...response.headers])));
    
    let data;
    try {
      // If the response is audio, we'll handle it directly
      if (response.headers.get('content-type')?.includes('audio')) {
        console.log('Received audio response from ElevenLabs');
        const audioBuffer = await response.arrayBuffer();
        const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
        
        return new Response(JSON.stringify({ 
          audio_data: base64Audio, 
          content_type: response.headers.get('content-type'),
          success: true
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      // Otherwise try to parse as JSON
      data = JSON.parse(responseText);
      console.log('ElevenLabs response parsed successfully');
    } catch (e) {
      console.error('Failed to parse ElevenLabs response:', responseText);
      throw new Error(`Failed to process ElevenLabs response: ${responseText}`);
    }

    if (!response.ok) {
      console.error('ElevenLabs API error:', response.status, data);
      throw new Error(`Failed to get response from ElevenLabs: ${response.status} ${JSON.stringify(data)}`);
    }

    return new Response(JSON.stringify({ 
      success: true,
      data: data
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in elevenlabs-url function:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'An unexpected error occurred',
        stack: error.stack,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
