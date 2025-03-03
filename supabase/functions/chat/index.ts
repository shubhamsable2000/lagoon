
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.33.2';
import { corsHeaders } from '../_shared/cors.ts';

const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY') || '';
const PERPLEXITY_API_KEY = Deno.env.get('PERPLEXITY_API_KEY') || '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';

console.log("Starting chat function with configuration:");
console.log(`SUPABASE_URL: ${SUPABASE_URL ? 'Set' : 'Not set'}`);
console.log(`SUPABASE_ANON_KEY: ${SUPABASE_ANON_KEY ? 'Set' : 'Not set'}`);
console.log(`OPENAI_API_KEY: ${OPENAI_API_KEY ? 'Set' : 'Not set'}`);
console.log(`PERPLEXITY_API_KEY: ${PERPLEXITY_API_KEY ? 'Set' : 'Not set'}`);

// Create a Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function fetchRelevantSources(query: string, visaStatus: string) {
  try {
    const { data: sources, error } = await supabase
      .from('legal_sources')
      .select('*')
      .filter('relevance_tags', 'cs', `{${visaStatus}}`)
      .limit(3);

    if (error) {
      throw error;
    }

    return sources.map((source) => ({
      title: source.title,
      url: source.url
    }));
  } catch (error) {
    console.error('Error fetching sources:', error);
    return [];
  }
}

async function perplexityRequest(prompt: string) {
  try {
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PERPLEXITY_API_KEY}`
      },
      body: JSON.stringify({
        model: 'pplx-70b-online',
        messages: [
          { role: 'system', content: 'You are Donna, a specialized immigration assistant. You provide helpful, accurate information on immigration laws and processes. You should be friendly, knowledgeable, and empathetic. Your responses should be well-structured, informative, and directly answer the user\'s questions about immigration procedures. Include links to official resources and forms when available.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        top_p: 0.9,
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Perplexity API Error: ${errorText}`);
    }

    const data = await response.json();
    console.log("Perplexity API response received");
    
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Error with Perplexity request:', error);
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { message, userProfile, isFirstMessage, isDetailedResponse, conversationId, rewrite, guestId } = await req.json();

    console.log("Request received:", { 
      message: message.substring(0, 100) + "...", 
      userProfileReceived: !!userProfile,
      isFirstMessage, 
      isDetailedResponse, 
      conversationId,
      rewrite,
      guestMode: !!guestId
    });

    if (!message) {
      throw new Error('No message provided');
    }

    // Determine if this is a guest or authenticated user
    const isGuestMode = !!guestId;
    console.log(`Operating in ${isGuestMode ? 'guest' : 'authenticated'} mode`);

    // Generate follow-up questions
    let followUpQuestions: string[] = [];
    let availableSources = [];
    
    try {
      const visaStatus = (userProfile?.visa_status || 'general').toLowerCase();
      availableSources = await fetchRelevantSources(message, visaStatus);
      
      const prompt = `
        The user is asking: "${message}"
        Based on this question about immigration, suggest 3 follow-up questions the user might want to ask next.
        Format your response as a JSON array of strings, nothing else. For example: ["Question 1?", "Question 2?", "Question 3?"]
      `;
      
      const suggestionsResponse = await perplexityRequest(prompt);
      try {
        // Try to parse the response as JSON
        followUpQuestions = JSON.parse(suggestionsResponse);
        
        // Ensure the response is an array
        if (!Array.isArray(followUpQuestions)) {
          followUpQuestions = [suggestionsResponse];
        }
        
        // Limit to 3 questions
        followUpQuestions = followUpQuestions.slice(0, 3);
      } catch (e) {
        console.error("Failed to parse follow-up questions:", e);
        // If parsing fails, extract questions using regex
        const questionRegex = /["']([^"']+\??)["']/g;
        const matches = suggestionsResponse.match(questionRegex);
        if (matches) {
          followUpQuestions = matches.map(m => m.replace(/["']/g, '')).slice(0, 3);
        } else {
          followUpQuestions = ["How does this affect my visa status?", "What documents do I need?", "What are the next steps?"];
        }
      }
    } catch (error) {
      console.error("Error generating follow-up questions:", error);
      followUpQuestions = ["How does this affect my visa status?", "What documents do I need?", "What are the next steps?"];
    }

    // Generate main response
    let responseDetail = isDetailedResponse ? "comprehensive" : "concise";
    if (rewrite) {
      responseDetail = "alternative concise";
    }

    const visaInfo = userProfile?.visa_status ? 
      `The user is on a ${userProfile.visa_status} visa from ${userProfile.country_of_origin}.` : 
      "The user's visa status is unknown.";

    const systemPrompt = `
      You are Donna, a friendly immigration assistant specializing in US immigration.
      For this query about: "${message}"
      
      ${visaInfo}
      
      Please provide a ${responseDetail} response that is:
      - Informative and accurate
      - Written in a conversational, helpful tone
      - Well-structured with clear paragraphs
      - Including specific details relevant to the user's visa status when applicable
      
      If referencing forms, laws, or procedures, mention their official names.
    `;

    console.log("Sending prompt to Perplexity...");
    const answer = await perplexityRequest(systemPrompt);
    console.log("Received response from Perplexity");

    const response = {
      answer,
      sources: availableSources,
      followUpQuestions
    };

    return new Response(JSON.stringify(response), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error('Error processing request:', error);
    
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  }
});
