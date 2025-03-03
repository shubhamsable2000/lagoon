
// This Edge Function handles chat interactions with Donna
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

// Create a Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// OpenAI settings
const openaiApiKey = Deno.env.get("OPENAI_API_KEY") || "";
const openaiModel = "gpt-4-turbo-preview";  // We can easily switch models here

const LEGAL_DISCLAIMER = "\n\n**** This is not legal advice. Donna is your friendly immigration assistant, but for official legal advice, please consult with a qualified immigration attorney. ****";

async function streamToString(stream) {
  const reader = stream.getReader();
  let result = '';
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    result += new TextDecoder().decode(value);
  }
  
  return result;
}

serve(async (req) => {
  try {
    // Get the request body
    const requestData = await req.json();
    
    // Extract data from the request
    const { 
      message, 
      userProfile, 
      isFirstMessage, 
      isDetailedResponse, 
      rewrite,
      conversationId,
      guestId 
    } = requestData;

    // Get guest ID from headers if it exists
    const guestIdFromHeader = req.headers.get('x-guest-id');
    const actualGuestId = guestId || guestIdFromHeader;
    
    console.log("Processing chat request:", { 
      messageLength: message.length,
      isFirstMessage,
      isDetailedResponse,
      rewrite,
      conversationId,
      guestId: actualGuestId
    });

    if (!message) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { headers: { "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Generate system prompt with user profile information
    let systemPrompt = `You are Donna, a friendly and helpful immigration assistant. You specialize in providing accurate, helpful information about immigration processes, visas, and legal requirements.

Your goal is to help users navigate the complexities of immigration systems, understand their options, and make informed decisions. When responding, be conversational but precise, and always frame your responses in a way that acknowledges you're providing information, not legal advice.

${userProfile.visa_status ? `The user is currently on a ${userProfile.visa_status} visa` : ""}
${userProfile.country_of_origin ? `and is from ${userProfile.country_of_origin}` : ""}. 

When providing information:
1. Be specific and concise but friendly
2. Reference official sources when possible
3. Clearly separate steps or requirements in your answers
4. When uncertain, acknowledge the limitations of your information
5. Always recommend consulting with a qualified immigration attorney for legal advice

The current date is ${new Date().toLocaleDateString()}.`;

    if (isDetailedResponse) {
      systemPrompt += "\nPlease provide a comprehensive, detailed response that thoroughly covers all aspects of the user's question. Include relevant timelines, requirements, exceptions, and potential challenges.";
    }

    if (rewrite) {
      systemPrompt += "\nPlease rewrite your previous response with a different tone and structure, making sure to include any important information that might have been missed.";
    }

    // Get conversation history if this is not the first message
    let conversationHistory = [];
    
    if (!isFirstMessage && conversationId) {
      // Fetch conversation history based on the conversation ID
      // Check if it's a guest or authenticated user
      let query = supabase
        .from('chat_messages')
        .select('message, is_user_message, created_at')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });
      
      if (actualGuestId) {
        // Filter by guest ID for guest users
        query = query.eq('guest_id', actualGuestId).eq('is_guest', true);
      }
      
      const { data: historyData, error: historyError } = await query;
      
      if (historyError) {
        console.error("Error fetching conversation history:", historyError);
      } else if (historyData && historyData.length > 0) {
        // Format the conversation history for the AI
        conversationHistory = historyData.map(item => ({
          role: item.is_user_message ? "user" : "assistant",
          content: item.message.replace(LEGAL_DISCLAIMER, "")  // Remove legal disclaimer from history
        }));
      }
    }

    // Prepare message array for OpenAI
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
    ];

    // Only add the current message if it's not already in the history
    if (conversationHistory.length === 0 || 
        conversationHistory[conversationHistory.length - 1].role !== "user" || 
        conversationHistory[conversationHistory.length - 1].content !== message) {
      messages.push({ role: "user", content: message });
    }

    console.log(`Sending ${messages.length} messages to OpenAI`);

    // Call OpenAI API
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiApiKey}`
      },
      body: JSON.stringify({
        model: openaiModel,
        messages: messages,
        temperature: 0.7,
        max_tokens: isDetailedResponse ? 2500 : 1500,
      })
    });

    if (!response.ok) {
      const errorText = await streamToString(response.body);
      console.error("OpenAI API error:", errorText);
      return new Response(
        JSON.stringify({ error: "Failed to get response from AI service" }),
        { headers: { "Content-Type": "application/json" }, status: 500 }
      );
    }

    const data = await response.json();
    const answer = data.choices[0].message.content;

    // Generate some example follow-up questions based on the answer and conversation context
    // Another approach would be to generate these with another AI call
    const generateFollowUpQuestions = () => {
      // This is a simple approach; you might want to use an AI model to generate these
      const basicQuestions = [
        "What are the next steps in this process?", 
        "How long does this typically take?",
        "What documents do I need for this?",
        "Are there any alternatives I should consider?",
        "What are common challenges with this process?",
        "How much does this typically cost?",
        "Can I expedite this process?",
        "What happens if my application is denied?",
        "Do I need an immigration attorney for this?",
        "How does my country of origin affect this process?"
      ];
      
      // Just return a random subset of 3 questions
      // In a real application, you'd want these to be contextually relevant
      return basicQuestions
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
    };

    // Search for related sources
    // This is a placeholder function. In a real app, you'd want to use a vector database
    // or other search mechanism to find relevant sources based on the query and response
    const findRelevantSources = async () => {
      try {
        // This is just a simple example of how you might query a database for sources
        const { data, error } = await supabase
          .from('legal_sources')
          .select('title, url, source_type, jurisdiction')
          .limit(3);
        
        if (error) {
          console.error("Error fetching sources:", error);
          return [];
        }
        
        return data || [];
      } catch (error) {
        console.error("Error in findRelevantSources:", error);
        return [];
      }
    };

    const sources = await findRelevantSources();
    const followUpQuestions = generateFollowUpQuestions();

    // Return the response
    return new Response(
      JSON.stringify({ 
        answer, 
        sources, 
        followUpQuestions 
      }),
      { headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error processing chat request:", error);
    return new Response(
      JSON.stringify({ error: "Failed to process request" }),
      { headers: { "Content-Type": "application/json" }, status: 500 }
    );
  }
});
