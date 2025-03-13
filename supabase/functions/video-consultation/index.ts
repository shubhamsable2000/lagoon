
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
    const { userMessage } = await req.json();

    // This is a placeholder for the actual AI response logic
    // In a real implementation, you would call an AI service API
    
    const aiResponses = [
      "I understand your concerns about visa extensions. Based on your situation, you might be eligible for a 6-month extension if you meet certain criteria.",
      "The H1B visa process typically takes 3-6 months for regular processing. Premium processing can expedite this to 15 calendar days for an additional fee.",
      "For naturalization, you generally need to have been a permanent resident for 5 years (or 3 years if married to a US citizen).",
      "When changing employers on an H1B visa, your new employer will need to file a new H1B petition. You can usually start working once the petition is filed.",
      "Great question! For an O-1 visa, you need to demonstrate extraordinary ability in your field through awards, publications, or other recognitions."
    ];
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const randomIndex = Math.floor(Math.random() * aiResponses.length);
    const response = aiResponses[randomIndex];

    return new Response(
      JSON.stringify({ 
        response,
        audioUrl: null // In the future, this could be a URL to an audio file for speech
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
