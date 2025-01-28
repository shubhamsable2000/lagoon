import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';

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
    const { message, userProfile } = await req.json();

    // Initialize OpenAI API call to understand the user's question
    const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a legal assistant specializing in immigration law. The user has the following profile:
              - Visa Status: ${userProfile.visaStatus}
              - Country of Origin: ${userProfile.countryOfOrigin}
              - Occupation: ${userProfile.occupation}
              
              Interpret their question and provide context for a search query.`
          },
          { role: 'user', content: message }
        ],
      }),
    });

    const openAIData = await openAIResponse.json();
    const interpretedQuestion = openAIData.choices[0].message.content;

    // Use Perplexity to search for relevant information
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
            content: `You are a legal assistant helping with immigration law questions. The user has the following profile:
              - Visa Status: ${userProfile.visaStatus}
              - Country of Origin: ${userProfile.countryOfOrigin}
              - Occupation: ${userProfile.occupation}
              
              Provide accurate, relevant information with sources.`
          },
          {
            role: 'user',
            content: interpretedQuestion
          }
        ],
        temperature: 0.2,
        max_tokens: 1000,
        return_sources: true,
      }),
    });

    const perplexityData = await perplexityResponse.json();
    
    // Store the message in the database
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    await supabase.from('chat_messages').insert([
      {
        user_id: userProfile.id,
        message: message,
        is_user_message: true,
      },
      {
        user_id: userProfile.id,
        message: perplexityData.choices[0].message.content,
        is_user_message: false,
        sources: perplexityData.choices[0].message.sources || null,
      }
    ]);

    return new Response(
      JSON.stringify({
        answer: perplexityData.choices[0].message.content,
        sources: perplexityData.choices[0].message.sources || [],
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in chat function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});