
// Follow this setup guide to integrate the Deno runtime into your application:
// https://deno.land/manual/getting_started/setup_your_environment

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-guest-id',
};

serve(async (req) => {
  console.log("Chat function invoked");
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log("Handling OPTIONS request");
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  try {
    const { message, userProfile, isFirstMessage, isDetailedResponse, rewrite, conversationId, guestId } = await req.json();
    console.log("Request payload:", { message, userProfile, isFirstMessage, isDetailedResponse, rewrite, conversationId, guestId });
    
    // Also check if we have a guest ID header (for authenticated requests)
    const guestIdHeader = req.headers.get('x-guest-id');
    const effectiveGuestId = guestId || guestIdHeader;
    
    console.log("Guest ID from header:", guestIdHeader);
    console.log("Effective guest ID:", effectiveGuestId);

    // Verify required parameters
    if (!message) {
      throw new Error('Message is required');
    }

    // Initialize Supabase client with service role
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Use the Perplexity API to generate a response
    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      throw new Error('PERPLEXITY_API_KEY not found in environment variables');
    }

    // Create system prompt based on user profile and request type
    let systemPrompt = "You are Donna, a friendly immigration assistant. ";
    
    if (userProfile) {
      systemPrompt += `The user has indicated they are from ${userProfile.country_of_origin} and currently have a ${userProfile.visa_status} status. `;
    }
    
    if (isDetailedResponse) {
      systemPrompt += "Provide a detailed and comprehensive response with in-depth information. Include specific regulations, requirements, and procedures where applicable. Cite authoritative sources when possible.";
    } else if (rewrite) {
      systemPrompt += "Rewrite your previous answer with a different perspective or approach, while maintaining accuracy.";
    } else {
      systemPrompt += "Provide a helpful, concise response that addresses the user's query directly. Be warm and encouraging, but prioritize accuracy. Break down complex concepts, and offer actionable next steps when appropriate.";
    }

    console.log("Using system prompt:", systemPrompt);

    // Add search parameters for better context
    const searchParams = {
      search_domain_filter: "immigration.gov, uscis.gov, ice.gov, dhs.gov, state.gov, travel.state.gov, education.gov, justice.gov",
      search_recency_filter: "month",
    };

    // Prepare the query for Perplexity
    const perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${perplexityApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k-online',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: message,
          },
        ],
        temperature: 0.2,
        top_p: 0.9,
        max_tokens: 1000,
        ...searchParams,
      }),
    });

    if (!perplexityResponse.ok) {
      const errorText = await perplexityResponse.text();
      console.error('Perplexity API error:', errorText);
      throw new Error(`Perplexity API returned ${perplexityResponse.status}: ${errorText}`);
    }

    console.log("Received response from Perplexity API");
    const perplexityData = await perplexityResponse.json();
    console.log("Perplexity response:", JSON.stringify(perplexityData));

    const answer = perplexityData.choices[0].message.content;
    
    // Extract sources from the Perplexity response
    const sources = perplexityData.citations ? perplexityData.citations.map((citation: string) => {
      let title = citation.split('/').pop() || citation;
      // Clean up the title
      title = title.replace(/-/g, ' ').replace(/\.(html|php|aspx)$/, '');
      title = title.split('?')[0]; // Remove query parameters
      title = title.charAt(0).toUpperCase() + title.slice(1); // Capitalize first letter
      
      return {
        title: title,
        url: citation
      };
    }) : [];

    // Generate follow-up questions based on the answer and message
    const followUpQuestionsPrompt = `Based on this conversation about immigration:
User: "${message}"
Assistant: "${answer}"

Generate 3 natural follow-up questions that the user might want to ask next. Each question should be directly related to the topic discussed and help the user get more specific information. Format as a simple JSON array of strings. Just return the JSON array, nothing else.`;

    const followUpResponse = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${perplexityApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k-online',
        messages: [
          {
            role: 'system',
            content: 'You generate follow-up questions based on a conversation. Return only a valid JSON array of strings.',
          },
          {
            role: 'user',
            content: followUpQuestionsPrompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
    });

    let followUpQuestions = [];
    if (followUpResponse.ok) {
      const followUpData = await followUpResponse.json();
      console.log("Follow-up questions response:", JSON.stringify(followUpData));
      
      try {
        const content = followUpData.choices[0].message.content;
        // Try to parse the JSON directly
        try {
          followUpQuestions = JSON.parse(content);
        } catch (e) {
          // If direct parsing fails, try to extract JSON from text
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            followUpQuestions = JSON.parse(jsonMatch[0]);
          }
        }
        
        // Ensure followUpQuestions is an array
        if (!Array.isArray(followUpQuestions)) {
          followUpQuestions = [];
        }
      } catch (error) {
        console.error("Error parsing follow-up questions:", error);
        followUpQuestions = [];
      }
    } else {
      console.error("Error generating follow-up questions:", await followUpResponse.text());
    }

    // Return the response
    return new Response(
      JSON.stringify({
        answer,
        sources,
        followUpQuestions,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error("Error in chat function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || 'An unknown error occurred',
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
