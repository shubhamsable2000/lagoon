
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Initialize Supabase client
const supabaseClient = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { 
    auth: {
      persistSession: false
    }
  }
);

serve(async (req) => {
  console.log('Request received:', {
    method: req.method,
    url: req.url,
    headers: Object.fromEntries(req.headers.entries()),
  });

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate OpenAI API key
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      console.error('OPENAI_API_KEY is not set');
      throw new Error('OpenAI API key is not configured');
    }

    // Parse request body
    const reqBody = await req.text();
    console.log('Raw request body:', reqBody);
    
    let body;
    try {
      body = JSON.parse(reqBody);
      console.log('Parsed request body:', body);
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      throw new Error('Invalid JSON in request body');
    }

    // Validate request body
    if (!body.text && !body.audio) {
      console.error('Missing required parameters');
      throw new Error('Request must include either text or audio parameter');
    }

    // Handle text-to-speech request
    if (body.text) {
      console.log('Processing text-to-speech request:', body.text);
      
      const speechResponse = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openAIApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: body.text,
          voice: 'alloy',
          response_format: 'mp3',
        }),
      });

      if (!speechResponse.ok) {
        const errorText = await speechResponse.text();
        console.error('OpenAI speech API error:', errorText);
        throw new Error(`Failed to generate speech: ${errorText}`);
      }

      const audioBuffer = await speechResponse.arrayBuffer();
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

      return new Response(
        JSON.stringify({ audio: base64Audio }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
    
    // Handle speech-to-text request
    if (body.audio) {
      console.log('Processing speech-to-text request');

      try {
        // Convert audio to text using Whisper
        const formData = new FormData();
        const blob = new Blob([Uint8Array.from(atob(body.audio), c => c.charCodeAt(0))], { type: 'audio/webm' });
        formData.append('file', blob, 'audio.webm');
        formData.append('model', 'whisper-1');

        const transcriptionResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openAIApiKey}`,
          },
          body: formData,
        });

        if (!transcriptionResponse.ok) {
          const errorText = await transcriptionResponse.text();
          console.error('OpenAI transcription API error:', errorText);
          throw new Error(`Failed to transcribe audio: ${errorText}`);
        }

        const transcription = await transcriptionResponse.json();
        const userMessage = transcription.text;
        console.log('Transcribed text:', userMessage);

        // Process transcribed text through chat function
        const chatResponse = await supabaseClient.functions.invoke('chat', {
          body: { 
            message: userMessage,
            userProfile: {
              visa_status: 'Unknown',
              country_of_origin: 'Unknown'
            },
            isFirstMessage: false,
            isDetailedResponse: false
          },
        });

        if (!chatResponse.data) {
          console.error('Chat function error - no data in response:', chatResponse);
          throw new Error('Chat function failed to return data');
        }

        if (chatResponse.error) {
          console.error('Chat function error:', chatResponse.error);
          throw new Error(`Chat function error: ${chatResponse.error.message}`);
        }

        const { answer } = chatResponse.data;
        console.log('Generated answer:', answer);

        // Convert response to speech
        const speechResponse = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openAIApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'tts-1',
            input: answer,
            voice: 'alloy',
            response_format: 'mp3',
          }),
        });

        if (!speechResponse.ok) {
          const errorText = await speechResponse.text();
          console.error('OpenAI speech API error:', errorText);
          throw new Error(`Failed to generate speech: ${errorText}`);
        }

        const audioBuffer = await speechResponse.arrayBuffer();
        const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

        return new Response(
          JSON.stringify({ 
            text: answer,
            audio: base64Audio,
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      } catch (error) {
        console.error('Error processing audio:', error);
        throw error;
      }
    }

    throw new Error('Invalid request: missing audio or text parameter');

  } catch (error) {
    console.error('Error in voice-chat function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
