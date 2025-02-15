import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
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

function ensureMessageAlternation(messages: any[]): any[] {
  const result: any[] = [];
  const systemMessages = messages.filter(msg => msg.role === 'system');
  const nonSystemMessages = messages.filter(msg => msg.role !== 'system');

  // Add system messages first
  result.push(...systemMessages);

  // Process non-system messages to ensure alternation
  let lastRole = 'assistant'; // Start with assistant so first user message is allowed

  for (const msg of nonSystemMessages) {
    if (msg.role === lastRole) {
      console.log(`Skipping message with same role (${msg.role})`);
      continue;
    }
    result.push(msg);
    lastRole = msg.role;
  }

  return result;
}

serve(async (req) => {
  console.log('Chat function received request:', {
    method: req.method,
    url: req.url,
    headers: Object.fromEntries(req.headers.entries())
  });
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS preflight request');
    return new Response(null, { 
      status: 204,
      headers: corsHeaders
    });
  }

  try {
    // Parse request body with validation
    let body;
    try {
      const reqBody = await req.text();
      console.log('Received raw request body:', reqBody);
      
      if (!reqBody) {
        throw new Error('Empty request body');
      }
      
      body = JSON.parse(reqBody);
      console.log('Parsed request body:', body);
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      return new Response(
        JSON.stringify({
          error: 'Invalid request body',
          details: parseError.message
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Validate required fields
    if (!body.message || typeof body.message !== 'string' || !body.message.trim()) {
      console.error('Invalid or missing message in request:', body);
      return new Response(
        JSON.stringify({
          error: 'Message is required',
          details: 'Message must be a non-empty string'
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    if (!body.userProfile) {
      console.error('Missing userProfile in request:', body);
      return new Response(
        JSON.stringify({
          error: 'User profile is required',
          details: 'Request must include user profile information'
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Extract user token if present
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    // Get user profile if token is present
    let userProfile = body.userProfile;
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

    // Fetch relevant legal sources based on the user's query
    console.log('Fetching legal sources for query:', body.message);
    const relevantLegalSources = await fetchRelevantLegalSources(body.message);
    console.log('Found relevant legal sources:', relevantLegalSources);

    // Get previous messages in the conversation
    let previousMessages = [];
    if (body.conversationId) {
      const { data: messages, error: dbError } = await supabaseClient
        .from('chat_messages')
        .select('message, is_user_message')
        .eq('conversation_id', body.conversationId)
        .order('created_at', { ascending: true })
        .limit(6);

      if (dbError) {
        console.error('Error fetching conversation history:', dbError);
      } else {
        previousMessages = messages;
      }
    }

    // Add legal context to the system message
    const legalSourcesContext = relevantLegalSources.length > 0
      ? `\nRelevant legal sources for this query include:
        ${relevantLegalSources.map(source => `- ${source.title} (${source.description})`).join('\n')}`
      : '';

    let formattedMessages = [{
      role: 'system',
      content: `You are Donna, a legal assistant specializing in immigration law. 
      You are speaking to a ${userProfile.visa_status} visa holder from ${userProfile.country_of_origin}${userProfile.occupation ? ` who works/studies at ${userProfile.occupation}` : ''}.
      ${body.isDetailedResponse ? 'Provide a comprehensive, detailed response with specific examples and references where applicable.' : 'Provide a concise, focused response.'}
      Always provide advice that is specifically relevant to their visa status and situation.
      Be precise and cite sources when possible.
      Format sources as markdown links: [Title](URL)
      
      When citing legal sources, prefer these sources in order:
      ${relevantLegalSources.map(source => `- ${source.title} (${source.url})`).join('\n')}
      
      IMPORTANT: Always include at least 2-3 relevant official website links for users to learn more. Prioritize these sources:
      1. USCIS official website (www.uscis.gov)
      2. Travel.State.Gov for visa information (travel.state.gov)
      3. Department of Homeland Security (www.dhs.gov)
      4. Official embassy websites
      
      Format your response with proper spacing and paragraphs.
      Include a "Learn More" section at the end with the most relevant links.
      Tailor your responses to address specific implications and requirements for ${userProfile.visa_status} visa holders.
      ${legalSourcesContext}`
    }];

    if (previousMessages && previousMessages.length > 0) {
      formattedMessages.push(...previousMessages.map(msg => ({
        role: msg.is_user_message ? 'user' : 'assistant',
        content: msg.message
      })));
    }

    formattedMessages.push({
      role: 'user',
      content: body.isDetailedResponse ? `Please provide a detailed, comprehensive response for: ${body.message}` : body.message
    });

    // Ensure message alternation
    formattedMessages = ensureMessageAlternation(formattedMessages);

    console.log('Sending request to Perplexity with messages:', formattedMessages);

    // Get answer from Perplexity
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
        max_tokens: body.isDetailedResponse ? 2000 : 1000,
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

    // Combine API sources with legal sources
    const allSources = [
      ...sources,
      ...relevantLegalSources.map(source => ({
        title: source.title,
        url: source.url
      }))
    ];

    // For detailed responses, use the Perplexity response directly
    if (body.isDetailedResponse) {
      return new Response(
        JSON.stringify({
          answer: detailedAnswer,
          sources: allSources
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
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a legal assistant. Create a concise, personalized summary of the following detailed answer.
            The user is on a ${userProfile.visa_status} visa, so make sure the response is specifically relevant to their visa status.
            Always start with "For ${userProfile.visa_status} visa holders," to emphasize the visa-specific nature of the advice.
            
            IMPORTANT: Keep any relevant official website links from the original response and add them in a "Learn More" section at the end.
            Format links as markdown: [Title](URL)
            
            Also, suggest 2-3 relevant follow-up questions the user might want to ask.
            
            Include relevant legal citations when available.`
          },
          {
            role: 'user',
            content: detailedAnswer
          }
        ],
        temperature: 0.7,
        max_tokens: 500,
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
    const response = openaiData.choices[0].message.content;

    // Extract follow-up questions using a regex pattern
    const followUpQuestions = response.match(/\?[^\n]*\n/g)?.map(q => q.trim()) || [];

    return new Response(
      JSON.stringify({
        answer: response,
        sources: allSources,
        followUpQuestions: followUpQuestions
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

function ensureMessageAlternation(messages: any[]): any[] {
  const result: any[] = [];
  const systemMessages = messages.filter(msg => msg.role === 'system');
  const nonSystemMessages = messages.filter(msg => msg.role !== 'system');

  // Add system messages first
  result.push(...systemMessages);

  // Process non-system messages to ensure alternation
  let lastRole = 'assistant'; // Start with assistant so first user message is allowed

  for (const msg of nonSystemMessages) {
    if (msg.role === lastRole) {
      console.log(`Skipping message with same role (${msg.role})`);
      continue;
    }
    result.push(msg);
    lastRole = msg.role;
  }

  return result;
}
