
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
    const { message, userProfile, isFirstMessage, isDetailedResponse, conversationHistory } = await req.json();
    
    if (!message || !userProfile) {
      console.error('Missing required parameters:', { message, userProfile });
      throw new Error('Missing required parameters');
    }

    console.log('Processing chat request:', {
      messageLength: message.length,
      userProfile: {
        visa_status: userProfile.visa_status,
        country_of_origin: userProfile.country_of_origin
      },
      isFirstMessage,
      isDetailedResponse,
      conversationHistoryLength: conversationHistory?.length || 0
    });

    // Check for Perplexity API key
    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      console.error('PERPLEXITY_API_KEY is not set');
      throw new Error('PERPLEXITY_API_KEY is not set');
    }

    const systemPrompt = `You are Donna, a legal assistant specializing in immigration law. 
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

    // Prepare messages array with system message
    const messages = [{
      role: 'system',
      content: systemPrompt
    }];

    // Process conversation history ensuring proper alternation
    if (conversationHistory && conversationHistory.length > 0) {
      const processedHistory = [];
      let currentRole = 'system'; // Start after system message

      for (const msg of conversationHistory) {
        const role = msg.isUser ? 'user' : 'assistant';
        
        // Only add message if it follows the correct alternation pattern
        if ((currentRole === 'system' && role === 'user') ||
            (currentRole === 'user' && role === 'assistant') ||
            (currentRole === 'assistant' && role === 'user')) {
          processedHistory.push({
            role,
            content: msg.text
          });
          currentRole = role;
        }
      }

      // Add only the last 4 processed messages
      messages.push(...processedHistory.slice(-4));
    }

    // Add current user message if it maintains alternation
    const lastRole = messages[messages.length - 1].role;
    if (lastRole === 'system' || lastRole === 'assistant') {
      messages.push({
        role: 'user',
        content: isDetailedResponse ? `Please provide a detailed, comprehensive response for: ${message}` : message
      });
    }

    console.log('Sending messages to Perplexity:', JSON.stringify(messages, null, 2));

    // First, get detailed answer and sources using Perplexity
    console.log('Calling Perplexity API...');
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
      console.error('Perplexity API error:', {
        status: perplexityResponse.status,
        statusText: perplexityResponse.statusText,
        response: errorText
      });
      throw new Error(`Perplexity API error: ${perplexityResponse.status} ${perplexityResponse.statusText} - ${errorText}`);
    }

    const perplexityData = await perplexityResponse.json();
    console.log('Received Perplexity response:', perplexityData);

    if (!perplexityData?.choices?.[0]?.message?.content) {
      console.error('Invalid Perplexity API response:', perplexityData);
      throw new Error('Invalid response from Perplexity API');
    }

    const detailedAnswer = perplexityData.choices[0].message.content;
    
    // Extract sources from the detailed answer
    const sources = extractSources(detailedAnswer);

    // For detailed responses, use the Perplexity response directly
    if (isDetailedResponse) {
      return new Response(
        JSON.stringify({
          answer: detailedAnswer,
          sources: sources
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    // For regular responses, use OpenAI to create a concise summary
    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      console.error('OPENAI_API_KEY is not set');
      throw new Error('OPENAI_API_KEY is not set');
    }

    console.log('Calling OpenAI API for concise summary...');
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a legal assistant. Create a concise, personalized summary of the following detailed answer.
            The user is on a ${userProfile.visa_status} visa, so make sure the response is specifically relevant to their visa status.
            Always start with "For ${userProfile.visa_status} visa holders," to emphasize the visa-specific nature of the advice.
            
            IMPORTANT: Keep any relevant official website links from the original response and add them in a "Learn More" section at the end.
            Format links as markdown: [Title](URL)`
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

    if (!openaiResponse.ok) {
      const errorText = await openaiResponse.text();
      console.error('OpenAI API error:', {
        status: openaiResponse.status,
        statusText: openaiResponse.statusText,
        response: errorText
      });
      throw new Error(`OpenAI API error: ${openaiResponse.status} ${openaiResponse.statusText} - ${errorText}`);
    }

    const openaiData = await openaiResponse.json();
    console.log('Received OpenAI response:', openaiData);

    if (!openaiData?.choices?.[0]?.message?.content) {
      console.error('Invalid OpenAI API response:', openaiData);
      throw new Error('Invalid response from OpenAI API');
    }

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
