
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders
    });
  }

  try {
    const { text, voice = "nova" } = await req.json();
    
    if (!text) {
      throw new Error("Text is required");
    }

    // Get the API key from environment variables
    const elevenLabsApiKey = Deno.env.get('ELEVEN_LABS_API_KEY');
    if (!elevenLabsApiKey) {
      throw new Error("ELEVEN_LABS_API_KEY is not configured");
    }

    console.log(`Converting text to speech: ${text.substring(0, 100)}...`);
    console.log(`Using voice: ${voice}`);
    console.log(`API key present: ${elevenLabsApiKey ? "Yes" : "No"}`);

    // Map voice names to IDs
    const voiceIds = {
      "aria": "9BWtsMINqrJLrRacOk9x",
      "roger": "CwhRBWXzGAHq8TQ4Fs17",
      "sarah": "EXAVITQu4vr4xnSDxMaL",
      "nova": "oWQhyFpuuyLuWupqFgwf"
    };
    
    // Get the voice ID or use Sarah as default
    const voiceId = voiceIds[voice.toLowerCase()] || "EXAVITQu4vr4xnSDxMaL";
    
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'xi-api-key': elevenLabsApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text,
        model_id: "eleven_turbo_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', errorText);
      throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
    }

    // Get audio as ArrayBuffer
    const audioArrayBuffer = await response.arrayBuffer();
    
    // Convert ArrayBuffer to base64
    const uint8Array = new Uint8Array(audioArrayBuffer);
    let binaryString = '';
    uint8Array.forEach(byte => {
      binaryString += String.fromCharCode(byte);
    });
    const base64Audio = btoa(binaryString);

    return new Response(
      JSON.stringify({ 
        audio: base64Audio,
        format: "mp3" 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    console.error('Error in text-to-speech function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
