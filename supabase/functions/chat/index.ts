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

  result.push(...systemMessages);

  let lastRole = 'assistant';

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

function extractFirstSentence(text: string): string {
  // Extract the first sentence (using common sentence terminators)
  const sentenceRegex = /^(.*?[.!?])\s+/;
  const match = text.match(sentenceRegex);
  
  if (match) {
    // Return first sentence plus context
    return match[1] + " For more information, please check the resources in the sidebar.";
  }
  
  // If no clear sentence break, return the first 100 characters
  return text.length > 100 ? text.substring(0, 100) + "... For more information, please check the resources in the sidebar." : text;
}

// Improved function to extract a better voice summary
function createVoiceSummary(text: string): string {
  // Try to find the first paragraph that seems like a direct answer
  const paragraphs = text.split(/\n\n+/);
  
  // First, look for a paragraph that doesn't start with a bullet point, number, or special character
  for (const paragraph of paragraphs) {
    const cleaned = paragraph.trim();
    // Skip headers, bullet points, numbered lists, etc.
    if (cleaned && !cleaned.match(/^(#+|\*|\-|\d+\.)/) && cleaned.length > 20) {
      // If paragraph is short enough, use it entirely
      if (cleaned.length < 200) {
        return cleaned;
      }
      
      // Otherwise, extract the first 1-2 sentences
      const sentenceMatch = cleaned.match(/^((?:[^.!?]+[.!?]\s*){1,2})/);
      if (sentenceMatch) {
        return sentenceMatch[0].trim() + " For more details, please check the sidebar.";
      }
      
      // Fallback to first 150 characters
      return cleaned.substring(0, 150) + "... For more information, please check the sidebar.";
    }
  }
  
  // Fallback to original first sentence extraction if no suitable paragraph found
  return extractFirstSentence(text);
}

serve(async (req) => {
  console.log('Chat function received request:', {
    method: req.method,
    url: req.url,
    headers: Object.fromEntries(req.headers.entries())
  });
  
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS preflight request');
    return new Response(null, { 
      status: 204,
      headers: corsHeaders
    });
  }

  try {
    const body = await req.json();
    console.log('Request body:', body);
    
    if (!body.message) {
      console.error('Missing message in request body');
      throw new Error('Message is required');
    }

    const { message, userProfile, isFirstMessage, isDetailedResponse, conversationId } = body;
    
    if (!userProfile) {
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

    let formattedMessages = [{
      role: 'system',
      content: `You are Donna, a legal assistant specializing in immigration law. 
      You are speaking to a ${userProfile.visa_status} visa holder from ${userProfile.country_of_origin}${userProfile.occupation ? ` who works/studies at ${userProfile.occupation}` : ''}.
      ${isDetailedResponse ? 'Provide a comprehensive, detailed response with specific examples and references where applicable.' : 'Provide a brief, one-sentence summary of your answer, followed by instructions to check the sidebar for more detailed information.'}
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
      Tailor your responses to address specific implications and requirements for ${userProfile.visa_status} visa holders.`
    }];

    if (previousMessages && previousMessages.length > 0) {
      formattedMessages.push(...previousMessages.map(msg => ({
        role: msg.is_user_message ? 'user' : 'assistant',
        content: msg.message
      })));
    }

    formattedMessages.push({
      role: 'user',
      content: isDetailedResponse ? `Please provide a detailed, comprehensive response for: ${message}` : message
    });

    formattedMessages = ensureMessageAlternation(formattedMessages);

    console.log('Final formatted messages for API:', formattedMessages);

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
    console.log('Received Perplexity response:', perplexityData);
    
    if (!perplexityData.choices?.[0]?.message?.content) {
      console.error('Invalid response format from Perplexity:', perplexityData);
      throw new Error('Invalid response format from Perplexity');
    }

    const detailedAnswer = perplexityData.choices[0].message.content;
    const sources = extractSources(detailedAnswer);
    
    // Generate a voice-optimized summary using the improved function
    const voiceSummary = createVoiceSummary(detailedAnswer);

    return new Response(
      JSON.stringify({
        answer: detailedAnswer,
        voiceSummary: voiceSummary,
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
