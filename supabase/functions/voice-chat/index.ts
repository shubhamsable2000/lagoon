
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

// Sample client data - used to train Donna on available client information
const clients = [
  {
    id: '1',
    name: 'Theresa Webb',
    phone: '(555) 123-4567',
    pendingBalance: 1500.00,
    openedAt: '22/10/2022',
    lastActivity: '15/03/2024',
    status: 'Active',
    attorneyAssigned: 'John Smith',
    caseType: ['Immigration', 'Family', 'Employment'],
    address: '123 Main St, New York, NY 10001',
    aNumber: 'A123456789',
    docketNumber: 'DOC-2024-001',
    nextHearingDate: '2024-04-15',
  },
  {
    id: '2',
    name: 'Robert Fox',
    phone: '(555) 456-7890',
    pendingBalance: 3200.00,
    openedAt: '18/06/2023',
    lastActivity: '12/03/2024',
    status: 'Active',
    attorneyAssigned: 'Emily Davis',
    caseType: ['Immigration', 'Employment'],
  },
  {
    id: '3',
    name: 'Cameron Williamson',
    phone: '(555) 234-5678',
    pendingBalance: 2300.00,
    openedAt: '15/01/2023',
    lastActivity: '14/03/2024',
    status: 'Pending',
    attorneyAssigned: 'Sarah Johnson',
    caseType: ['Immigration', 'Employment'],
  },
  {
    id: '4',
    name: 'Leslie Alexander',
    phone: '(555) 345-6789',
    pendingBalance: 800.00,
    openedAt: '03/03/2023',
    lastActivity: '10/03/2024',
    status: 'Closed',
    attorneyAssigned: 'Michael Brown',
    caseType: ['Family'],
  },
  {
    id: '5',
    name: 'Jane Cooper',
    phone: '(555) 567-8901',
    pendingBalance: 1750.00,
    openedAt: '30/09/2023',
    lastActivity: '13/03/2024',
    status: 'Pending',
    attorneyAssigned: 'David Wilson',
    caseType: ['Family', 'Employment'],
  }
];

// Process base64 data in smaller chunks to prevent stack overflow
function processBase64Chunks(base64String: string): Uint8Array {
  try {
    if (!base64String) {
      throw new Error('Empty audio data received');
    }

    // Remove data URL prefix if present
    const base64Data = base64String.replace(/^data:audio\/\w+;base64,/, '');
    if (!base64Data.match(/^[A-Za-z0-9+/]*={0,2}$/)) {
      throw new Error('Invalid base64 format');
    }

    // Process in smaller chunks to prevent stack overflow
    const chunkSize = 4096; // Increased chunk size for better performance
    const chunks: Uint8Array[] = [];
    let offset = 0;

    while (offset < base64Data.length) {
      const chunk = base64Data.slice(offset, offset + chunkSize);
      try {
        const binaryChunk = atob(chunk);
        const bytes = new Uint8Array(binaryChunk.length);
        for (let i = 0; i < binaryChunk.length; i++) {
          bytes[i] = binaryChunk.charCodeAt(i);
        }
        chunks.push(bytes);
      } catch (error) {
        console.error('Chunk processing error at offset', offset, ':', error);
        throw new Error(`Failed to process chunk at offset ${offset}: ${error.message}`);
      }
      offset += chunkSize;
    }

    // Combine chunks
    const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let position = 0;

    for (const chunk of chunks) {
      result.set(chunk, position);
      position += chunk.length;
    }

    if (result.length === 0) {
      throw new Error('No audio data produced after processing');
    }

    console.log('Audio processing complete. Size:', result.length, 'bytes');
    return result;
  } catch (error) {
    console.error('Error processing audio data:', error);
    throw new Error(`Failed to process audio data: ${error.message}`);
  }
}

serve(async (req) => {
  console.log('Request received:', {
    method: req.method,
    url: req.url,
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

    // Validate ElevenLabs API key
    const elevenLabsApiKey = Deno.env.get('ELEVENLABS_API_KEY');
    if (!elevenLabsApiKey) {
      console.error('ELEVENLABS_API_KEY is not set');
      throw new Error('ElevenLabs API key is not configured');
    }
    console.log('Using ElevenLabs API key (first 4 chars):', elevenLabsApiKey.substring(0, 4) + '...');

    // Parse request body with validation
    const reqBody = await req.text();
    console.log('Raw request body length:', reqBody.length);
    
    let body;
    try {
      body = JSON.parse(reqBody);
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      throw new Error('Invalid JSON in request body');
    }

    // Extract user token if present
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    // Get user profile if token is present
    let userProfile = null;
    let voiceId = body.voice_id || 'EXAVITQu4vr4xnSDxMaL';  // Get voice ID from request or use default
    
    if (token) {
      const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
      if (authError) {
        console.error('Auth error:', authError);
      } else if (user) {
        const { data: profile, error: profileError } = await supabaseClient
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        if (profileError) {
          console.error('Profile fetch error:', profileError);
        } else {
          userProfile = profile;
          
          // Use voice_id from profile if available and not explicitly set in request
          if (profile.voice_id && !body.voice_id) {
            voiceId = profile.voice_id;
            console.log('Using voice ID from user profile:', voiceId);
          }
        }
      }
    }

    // Use default profile if not found
    if (!userProfile) {
      userProfile = {
        visa_status: 'Unknown',
        country_of_origin: 'Unknown'
      };
    }

    // Validate request body
    if (!body.text && !body.audio) {
      console.error('Missing required parameters');
      throw new Error('Request must include either text or audio parameter');
    }

    // Handle text-to-speech request
    if (body.text) {
      console.log('Processing text-to-speech request:', body.text);
      
      // First, get response from chat function
      const chatResponse = await supabaseClient.functions.invoke('chat', {
        body: { 
          message: body.text,
          userProfile,
          isFirstMessage: false,
          isDetailedResponse: false
        },
      });

      if (chatResponse.error) {
        console.error('Chat function error:', chatResponse.error);
        throw new Error(`Chat function error: ${chatResponse.error.message}`);
      }

      const { data } = chatResponse;
      if (!data?.answer) {
        console.error('Chat function error - no answer in response:', chatResponse);
        throw new Error('Chat function failed to return an answer');
      }
      
      const answerText = data.answer;
      console.log('Generated response:', answerText);

      // Use ElevenLabs for higher quality voice with the specified or default voice ID
      try {
        console.log(`Using ElevenLabs with voice ID: ${voiceId}`);
        const speechResponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`, {
          method: 'POST',
          headers: {
            'xi-api-key': elevenLabsApiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: answerText,
            model_id: "eleven_monolingual_v1",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75
            }
          }),
        });

        if (!speechResponse.ok) {
          const errorText = await speechResponse.text();
          console.error('ElevenLabs speech API error:', errorText);
          throw new Error(`Failed to generate speech with ElevenLabs: ${errorText}`);
        }

        const audioBuffer = await speechResponse.arrayBuffer();
        const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

        return new Response(
          JSON.stringify({ 
            answer: answerText,
            audio: base64Audio 
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      } catch (elevenLabsError) {
        console.error('Error with ElevenLabs, falling back to OpenAI TTS:', elevenLabsError);
        
        // Fallback to OpenAI TTS if ElevenLabs fails
        const openAIResponse = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openAIApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'tts-1',
            input: answerText,
            voice: 'alloy',
            response_format: 'mp3',
          }),
        });

        if (!openAIResponse.ok) {
          const errorText = await openAIResponse.text();
          console.error('OpenAI speech API error:', errorText);
          throw new Error(`Failed to generate speech with OpenAI: ${errorText}`);
        }

        const audioBuffer = await openAIResponse.arrayBuffer();
        const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

        return new Response(
          JSON.stringify({ 
            answer: answerText,
            audio: base64Audio 
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
    }
    
    // Handle speech-to-text request (audio processing)
    if (body.audio) {
      console.log('Processing speech-to-text request');
      console.log('Audio data length:', body.audio.length);

      try {
        // Validate and process audio data
        if (typeof body.audio !== 'string') {
          throw new Error('Audio data must be a base64 string');
        }

        console.log('Starting audio processing...');
        const audioData = processBase64Chunks(body.audio);
        console.log('Audio processing successful. Size:', audioData.length, 'bytes');
        
        if (!audioData.length) {
          throw new Error('No valid audio data to process');
        }
        
        // Convert audio to text using Whisper
        const formData = new FormData();
        const blob = new Blob([audioData], { type: 'audio/webm' });
        formData.append('file', blob, 'audio.webm');
        formData.append('model', 'whisper-1');
        formData.append('language', 'en'); // Specify language for better accuracy
        formData.append('response_format', 'json');
        formData.append('temperature', '0.2'); // Lower temperature for more accurate transcription

        console.log('Sending request to Whisper API...');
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
        let userMessage = transcription.text || '';
        console.log('Transcribed text:', userMessage);
        
        // Handle empty or very short transcriptions more gracefully
        if (!userMessage || userMessage.trim().length < 2) {
          console.warn('Empty or very short transcription received');
          return new Response(
            JSON.stringify({ 
              text: "",
              answer: "I couldn't hear you clearly. Could you please speak again?",
              audio: "" 
            }),
            {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        // Process transcribed text through chat function
        const chatResponse = await supabaseClient.functions.invoke('chat', {
          body: { 
            message: userMessage,
            userProfile,
            isFirstMessage: false,
            isDetailedResponse: false,
            clients // Pass the clients data to the chat function
          },
        });

        if (chatResponse.error) {
          console.error('Chat function error:', chatResponse.error);
          throw new Error(`Chat function error: ${chatResponse.error.message}`);
        }

        const { data } = chatResponse;
        if (!data?.answer) {
          console.error('Chat function error - no answer in response:', chatResponse);
          throw new Error('Chat function failed to return an answer');
        }
        
        const answerText = data.answer;
        console.log('Generated response for audio input:', answerText);

        // Use ElevenLabs for higher quality voice with the specified or default voice ID
        try {
          console.log(`Using ElevenLabs with voice ID: ${voiceId}`);
          const speechResponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: 'POST',
            headers: {
              'xi-api-key': elevenLabsApiKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              text: answerText,
              model_id: "eleven_monolingual_v1",
              voice_settings: {
                stability: 0.5,
                similarity_boost: 0.75
              }
            }),
          });

          if (!speechResponse.ok) {
            const errorText = await speechResponse.text();
            console.error('ElevenLabs speech API error:', errorText);
            throw new Error(`Failed to generate speech with ElevenLabs: ${errorText}`);
          }

          const audioBuffer = await speechResponse.arrayBuffer();
          const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

          return new Response(
            JSON.stringify({ 
              text: userMessage,
              answer: answerText,
              audio: base64Audio 
            }),
            {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        } catch (elevenLabsError) {
          console.error('Error with ElevenLabs, falling back to OpenAI TTS:', elevenLabsError);
          
          // Fallback to OpenAI TTS if ElevenLabs fails
          const openAIResponse = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${openAIApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'tts-1',
              input: answerText,
              voice: 'alloy',
              response_format: 'mp3',
            }),
          });

          if (!openAIResponse.ok) {
            const errorText = await openAIResponse.text();
            console.error('OpenAI speech API error:', errorText);
            throw new Error(`Failed to generate speech with OpenAI: ${errorText}`);
          }

          const audioBuffer = await openAIResponse.arrayBuffer();
          const base64Audio = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));

          return new Response(
            JSON.stringify({ 
              text: userMessage,
              answer: answerText,
              audio: base64Audio 
            }),
            {
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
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

// Helper functions for client queries
const findClientByName = (name: string, clients: any[]) => {
  const normalizedName = name.toLowerCase();
  return clients.find(client => 
    client.name.toLowerCase().includes(normalizedName)
  );
};

const formatClientResponse = (client: any) => {
  if (!client) {
    return "I couldn't find a client with that name. Could you please verify the name and try again?";
  }

  return `I found the case information for ${client.name}. Their case status is ${client.status}. 
They are assigned to attorney ${client.attorneyAssigned} and their case was opened on ${client.openedAt}. 
${client.nextHearingDate ? `Their next hearing is scheduled for ${client.nextHearingDate}.` : ''}
${client.docketNumber ? `The docket number is ${client.docketNumber}.` : ''}
Would you like to know more specific details about their case?`;
};
