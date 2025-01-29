import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, userProfile, isFirstMessage } = await req.json();

    // Create a personalized system prompt based on user profile
    const systemPrompt = `You are Tarj, a legal assistant specializing in immigration law. 
    You are speaking to a ${userProfile.visa_status} visa holder from ${userProfile.country_of_origin}${userProfile.occupation ? ` who works as ${userProfile.occupation}` : ''}.
    Always provide advice that is specifically relevant to their visa status and situation.
    Be precise and cite sources when possible.
    Format sources as markdown links: [Title](URL)
    Tailor your responses to address specific implications and requirements for ${userProfile.visa_status} visa holders.`;

    // First, get detailed answer and sources using Perplexity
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
            content: systemPrompt
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.2,
        max_tokens: 1000,
      }),
    });

    const perplexityData = await perplexityResponse.json();
    const detailedAnswer = perplexityData.choices[0].message.content;
    
    // Extract sources from the detailed answer
    const sources = extractSources(detailedAnswer);

    // Then, use OpenAI to create a concise, personalized summary
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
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
            content: `You are a legal assistant. Create a concise, personalized 4-sentence summary of the following detailed answer.
            The user is on a ${userProfile.visa_status} visa, so make sure the response is specifically relevant to their visa status.
            Always start with "For ${userProfile.visa_status} visa holders," to emphasize the visa-specific nature of the advice.`
          },
          {
            role: 'user',
            content: detailedAnswer
          }
        ],
        temperature: 0.7,
        max_tokens: 250,
      }),
    });

    const openaiData = await openaiResponse.json();
    let summary = openaiData.choices[0].message.content;

    // Ensure the response always starts with the visa status context
    if (!summary.startsWith(`For ${userProfile.visa_status}`)) {
      summary = `For ${userProfile.visa_status} visa holders, ${summary}`;
    }

    return new Response(
      JSON.stringify({
        answer: summary,
        sources: sources
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});

function extractSources(text: string): { title: string; url: string }[] {
  const sources: { title: string; url: string }[] = [];
  const regex = /\[(.*?)\]\((https?:\/\/[^\s\)]+)\)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    sources.push({
      title: match[1],
      url: match[2]
    });
  }

  return sources;
}