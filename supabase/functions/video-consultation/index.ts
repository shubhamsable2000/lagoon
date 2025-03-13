
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ELEVEN_LABS_API_KEY = Deno.env.get('ELEVEN_LABS_API_KEY');
const VOICE_ID = "EXAVITQu4vr4xnSDxMaL"; // Sarah voice

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userMessage } = await req.json();
    
    // Generate AI response based on user query
    // This is using predefined responses for immigration scenarios
    // In a production app, this would call an LLM API
    
    let response = "";
    
    // Generate an appropriate response based on user message keywords
    const lowerCaseMessage = userMessage.toLowerCase();
    
    if (lowerCaseMessage.includes("visa") && (lowerCaseMessage.includes("extension") || lowerCaseMessage.includes("extend"))) {
      response = "I understand your concerns about visa extensions. Based on your situation, you might be eligible for a 6-month extension if you meet certain criteria. The key requirements include maintaining your status, filing before your current visa expires, and demonstrating valid reasons for the extension.";
    } else if (lowerCaseMessage.includes("h1b") || lowerCaseMessage.includes("h-1b")) {
      response = "The H1B visa process typically takes 3-6 months for regular processing. Premium processing can expedite this to 15 calendar days for an additional fee. The visa has an initial period of 3 years and can be extended for another 3 years, for a total of 6 years.";
    } else if (lowerCaseMessage.includes("naturalization") || lowerCaseMessage.includes("citizen")) {
      response = "For naturalization, you generally need to have been a permanent resident for 5 years (or 3 years if married to a US citizen). You'll need to meet physical presence requirements, demonstrate good moral character, and pass English language and civics tests.";
    } else if (lowerCaseMessage.includes("employer") || lowerCaseMessage.includes("job") || lowerCaseMessage.includes("work")) {
      response = "When changing employers on an H1B visa, your new employer will need to file a new H1B petition. You can usually start working once the petition is filed. It's important to maintain continuous employment status during this transition to avoid falling out of status.";
    } else if (lowerCaseMessage.includes("o-1") || lowerCaseMessage.includes("extraordinary")) {
      response = "For an O-1 visa, you need to demonstrate extraordinary ability in your field through awards, publications, or other recognitions. This visa is for individuals who have risen to the top of their field and have received substantial recognition for their achievements.";
    } else if (lowerCaseMessage.includes("green card") || lowerCaseMessage.includes("permanent resident")) {
      response = "There are several pathways to obtain a green card, including family sponsorship, employment-based immigration, refugee or asylum status, and the diversity visa lottery. Processing times vary widely depending on the category and your country of origin, ranging from several months to several years.";
    } else if (lowerCaseMessage.includes("travel") || lowerCaseMessage.includes("leave") || lowerCaseMessage.includes("return")) {
      response = "If you need to travel while your immigration application is pending, you may need to obtain advance parole to ensure you can return to the US. Leaving without proper authorization could result in your application being considered abandoned.";
    } else {
      response = "I'd be happy to assist with your immigration questions. I can provide information about visa types, application processes, eligibility requirements, and documentation needed for various immigration benefits. What specific aspect of immigration law would you like to know more about?";
    }

    // Generate voice audio with Eleven Labs if API key is available
    let audioUrl = null;
    
    if (ELEVEN_LABS_API_KEY) {
      try {
        console.log("Generating audio with Eleven Labs");
        
        const elevenLabsResponse = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/stream`,
          {
            method: "POST",
            headers: {
              "xi-api-key": ELEVEN_LABS_API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: response,
              model_id: "eleven_multilingual_v2",
              voice_settings: {
                stability: 0.5,
                similarity_boost: 0.75,
              },
            }),
          }
        );

        if (elevenLabsResponse.ok) {
          // Get the audio data as an ArrayBuffer
          const audioData = await elevenLabsResponse.arrayBuffer();
          
          // Convert to base64 for transmitting to the client
          const base64Audio = btoa(
            new Uint8Array(audioData).reduce(
              (data, byte) => data + String.fromCharCode(byte),
              ''
            )
          );
          
          audioUrl = `data:audio/mpeg;base64,${base64Audio}`;
          console.log("Audio generated successfully");
        } else {
          console.error("Eleven Labs API error:", await elevenLabsResponse.text());
        }
      } catch (error) {
        console.error("Error generating audio:", error);
      }
    }

    return new Response(
      JSON.stringify({ 
        response,
        audioUrl 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
    
  } catch (error) {
    console.error("Error in video-consultation function:", error);
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
