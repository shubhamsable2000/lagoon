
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
    const { text, voice = "en-US-Wavenet-D" } = await req.json();
    
    if (!text) {
      throw new Error("Text is required");
    }

    // Get the API key from environment variables
    const googleApiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!googleApiKey) {
      throw new Error("GOOGLE_API_KEY is not configured");
    }

    console.log(`Converting text to speech: ${text.substring(0, 100)}...`);
    console.log(`Using voice: ${voice}`);
    console.log(`API key present: ${googleApiKey ? "Yes" : "No"}`);

    // Make request to Google Text-to-Speech API
    const response = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${googleApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: { text },
        voice: {
          languageCode: voice.split('-')[0] + '-' + voice.split('-')[1],
          name: voice,
        },
        audioConfig: {
          audioEncoding: 'MP3',
          pitch: 0,
          speakingRate: 1,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google TTS API error:', errorText);
      throw new Error(`Google TTS API error: ${response.status} - ${errorText}`);
    }

    // Parse the response to get base64 audio data
    const responseData = await response.json();
    
    // Google TTS returns base64 audio directly
    const base64Audio = responseData.audioContent;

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
