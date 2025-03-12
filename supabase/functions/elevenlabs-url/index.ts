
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

    console.log('Attempting to get signed URL from ElevenLabs with API key (first 5 chars):', apiKey.substring(0, 5) + '...');

    // Get signed URL from ElevenLabs
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=donna`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    const responseText = await response.text();
    console.log('ElevenLabs response status:', response.status);
    console.log('ElevenLabs response headers:', JSON.stringify(Object.fromEntries([...response.headers])));
    
    let data;
    try {
      data = JSON.parse(responseText);
      console.log('ElevenLabs response parsed successfully');
    } catch (e) {
      console.error('Failed to parse ElevenLabs response:', responseText);
      throw new Error(`Failed to parse ElevenLabs response: ${responseText}`);
    }

    if (!response.ok) {
      console.error('ElevenLabs API error:', response.status, data);
      throw new Error(`Failed to get signed URL: ${response.status} ${JSON.stringify(data)}`);
    }

    if (!data.signed_url) {
      console.error('No signed URL in response:', data);
      throw new Error('No signed URL in ElevenLabs response');
    }

    console.log('Signed URL obtained successfully');

    return new Response(JSON.stringify({ url: data.signed_url }), {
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
