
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

// Greeting detection helper
const isGreeting = (message: string): boolean => {
  const greetings = [
    'hi', 'hello', 'hey', 'good morning', 'good afternoon', 
    'good evening', 'hi there', 'hello there', 'howdy', 
    'greetings', 'hola', 'bonjour', 'sup'
  ];
  const lowercaseMessage = message.toLowerCase().trim();
  return greetings.some(greeting => lowercaseMessage.startsWith(greeting));
};

// Generate greeting response
const generateGreetingResponse = (userProfile: any): string => {
  const greetings = [
    `Hi there! I'm here to help with any immigration questions you have about your ${userProfile.visa_status} visa.`,
    `Hello! How can I assist you with your ${userProfile.visa_status} visa today?`,
    `Hey! I'm ready to help answer your immigration questions.`,
    `Welcome! I'm here to provide information about your ${userProfile.visa_status} visa status.`
  ];
  return greetings[Math.floor(Math.random() * greetings.length)];
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, userProfile, isFirstMessage, isDetailedResponse, conversationId } = await req.json();
    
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
      conversationId
    });

    // Check if the message is a greeting
    if (isGreeting(message)) {
      const greetingResponse = generateGreetingResponse(userProfile);
      return new Response(
        JSON.stringify({
          answer: greetingResponse,
          sources: []
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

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
    Tailor your responses to address specific implications and requirements for ${userProfile.visa_status} visa holders.
    
    Additional context:
    - User's occupation: ${userProfile.occupation || 'Not specified'}
    - First interaction: ${isFirstMessage ? 'Yes' : 'No'}
    - Detailed response requested: ${isDetailedResponse ? 'Yes' : 'No'}`;

    // Get previous messages in the conversation
    const { data: previousMessages, error: dbError } = await supabaseClient
      .from('chat_messages')
      .select('message, is_user_message')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(6);

    if (dbError) {
      console.error('Error fetching conversation history:', dbError);
      throw dbError;
    }

    // Ensure messages alternate between user and assistant
    let formattedMessages = [{
      role: 'system',
      content: systemPrompt
    }];

    // Process previous messages to ensure alternating roles
    if (previousMessages && previousMessages.length > 0) {
      let lastRole = null;
      for (const msg of previousMessages) {
        const currentRole = msg.is_user_message ? 'user' : 'assistant';
        
        // Skip if this would create two messages with the same role in sequence
        if (lastRole === currentRole) {
          console.log(`Skipping message to maintain alternation, role: ${currentRole}`);
          continue;
        }

        formattedMessages.push({
          role: currentRole,
          content: msg.message
        });
        
        lastRole = currentRole;
      }
    }

    // Add the current user message
    // Only add if the last message wasn't from the user
    if (formattedMessages.length === 1 || formattedMessages[formattedMessages.length - 1].role !== 'user') {
      formattedMessages.push({
        role: 'user',
        content: isDetailedResponse ? `Please provide a detailed, comprehensive response for: ${message}` : message
      });
    }

    console.log('Final formatted messages for API:', formattedMessages);

    // First, get detailed answer and sources using Perplexity
    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      console.error('PERPLEXITY_API_KEY is not set');
      throw new Error('PERPLEXITY_API_KEY is not configured');
    }

    const perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${perplexityApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k-online',
        messages: formattedMessages,
        temperature: 0.2,
        max_tokens: isDetailedResponse ? 2000 : 1000,
      }),
    });

    if (!perplexityResponse.ok) {
      const errorText = await perplexityResponse.text();
      console.error('Perplexity API error:', {
        status: perplexityResponse.status,
        statusText: perplexityResponse.statusText,
        error: errorText
      });
      throw new Error(`Perplexity API error: ${perplexityResponse.status} - ${errorText}`);
    }

    const perplexityData = await perplexityResponse.json();
    console.log('Received Perplexity response');
    const detailedAnswer = perplexityData.choices[0].message.content;
    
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
    console.log('Calling OpenAI API for concise summary...');
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      console.error('OPENAI_API_KEY is not set');
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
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
        error: errorText
      });
      throw new Error(`OpenAI API error: ${openaiResponse.status} - ${errorText}`);
    }

    const openaiData = await openaiResponse.json();
    console.log('Received OpenAI response');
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
