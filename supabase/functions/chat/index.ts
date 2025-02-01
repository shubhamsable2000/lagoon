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
    const { message, userProfile, isFirstMessage, isDetailedResponse, previousMessages = [] } = await req.json();
    
    if (!message || !userProfile) {
      console.error('Missing required parameters:', { message, userProfile });
      throw new Error('Missing required parameters');
    }

    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      console.error('Perplexity API key is not configured');
      throw new Error('Perplexity API key is not configured');
    }

    console.log('Processing chat request:', {
      messageLength: message.length,
      userProfile: {
        visa_status: userProfile.visa_status,
        country_of_origin: userProfile.country_of_origin
      },
      isFirstMessage,
      isDetailedResponse,
      previousMessagesCount: previousMessages.length
    });

    // Create a personalized system prompt based on user profile
    const systemPrompt = `You are Tasha, a legal assistant specializing in immigration law. 
    You are speaking to a ${userProfile.visa_status} visa holder from ${userProfile.country_of_origin}${userProfile.occupation ? ` who works/studies at ${userProfile.occupation}` : ''}.
    ${isDetailedResponse ? 'Provide a comprehensive, detailed response with specific examples and references where applicable.' : 'Provide a concise, focused response.'}
    Always provide advice that is specifically relevant to their visa status and situation.
    Be precise and cite sources when possible.
    Format sources as markdown links: [Title](URL)
    
    IMPORTANT: Always include at least 2-3 relevant official website links for users to learn more. Prioritize these sources:
    1. USCIS official website (www.uscis.gov)
    2. Travel.State.Gov for visa information (travel.state.gov)
    3. Department of Homeland Security (www.dhs.gov)
    4. Official embassy websites
    
    Format your response with proper spacing and paragraphs.
    Include a "Learn More" section at the end with the most relevant links.
    Tailor your responses to address specific implications and requirements for ${userProfile.visa_status} visa holders.`;

    // Prepare conversation history for context
    const messages = [
      { role: 'system', content: systemPrompt },
      ...previousMessages.map((msg: { text: string; isUser: boolean }) => ({
        role: msg.isUser ? 'user' : 'assistant',
        content: msg.text
      })),
      { role: 'user', content: message }
    ];

    console.log('Calling Perplexity API with conversation history...');
    
    try {
      const perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${perplexityApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-sonar-small-128k-online',
          messages: messages,
          temperature: 0.2,
          max_tokens: isDetailedResponse ? 2000 : 1000,
        }),
      });

      if (!perplexityResponse.ok) {
        const errorText = await perplexityResponse.text();
        console.error('Perplexity API error response:', errorText);
        throw new Error(`Perplexity API returned status ${perplexityResponse.status}: ${errorText}`);
      }

      const perplexityData = await perplexityResponse.json();
      console.log('Received Perplexity response');
      
      if (!perplexityData.choices || !perplexityData.choices[0]) {
        console.error('Invalid response format from Perplexity:', perplexityData);
        throw new Error('Invalid response format from Perplexity API');
      }

      const detailedAnswer = perplexityData.choices[0].message.content;
      
      // Extract sources from the detailed answer
      const sources = extractSources(detailedAnswer);

      return new Response(
        JSON.stringify({
          answer: detailedAnswer,
          sources: sources
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    } catch (perplexityError) {
      console.error('Perplexity API error:', perplexityError);
      throw new Error(`Failed to get response from Perplexity API: ${perplexityError.message}`);
    }
  } catch (error) {
    console.error('Error in chat function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
        details: error.toString()
      }),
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