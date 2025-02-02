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
    const { visa_status } = await req.json();
    
    if (!visa_status) {
      throw new Error('Visa status is required');
    }

    console.log('Fetching news for visa status:', visa_status);

    // Create a query based on visa status
    const query = `Find the latest immigration news and policy updates from the United States that are relevant for ${visa_status} visa holders. Focus on official announcements, policy changes, and important updates from USCIS, DHS, or other government sources. Format the response as a JSON array with exactly 3 news items, each containing title, description, url, and image_url fields. Make sure all URLs are valid and point to official government sources or reputable news websites. For image_url, provide URLs to relevant immigration-related images or photos that represent the news story.`;

    const perplexityResponse = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('PERPLEXITY_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-sonar-small-128k-online',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that finds and summarizes immigration news. Always provide real, factual news from reliable sources with relevant images. Format responses as structured JSON data.'
          },
          {
            role: 'user',
            content: query
          }
        ],
        temperature: 0.2,
        max_tokens: 1000,
      }),
    });

    if (!perplexityResponse.ok) {
      throw new Error('Failed to fetch news from Perplexity API');
    }

    const perplexityData = await perplexityResponse.json();
    console.log('Received Perplexity response');

    // Parse the response to extract news items
    let newsContent = perplexityData.choices[0].message.content;
    
    // If the response is a string, try to parse it as JSON
    let newsItems;
    try {
      if (typeof newsContent === 'string') {
        // Remove any markdown formatting if present
        newsContent = newsContent.replace(/```json\n?|\n?```/g, '');
        newsItems = JSON.parse(newsContent);
      } else {
        newsItems = newsContent;
      }
    } catch (error) {
      console.error('Error parsing news items:', error);
      throw new Error('Failed to parse news data');
    }

    // Ensure we have an array of news items
    if (!Array.isArray(newsItems)) {
      throw new Error('Invalid news data format');
    }

    // Format and validate each news item (limit to 3)
    const formattedNews = newsItems.slice(0, 3).map(item => ({
      title: item.title || 'Immigration Update',
      description: item.description || 'Latest immigration news update',
      url: item.url || 'https://www.uscis.gov',
      image_url: item.image_url || null
    }));

    return new Response(
      JSON.stringify({
        news: formattedNews
      }),
      {
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
      },
    );
  } catch (error) {
    console.error('Error in fetch-immigration-news function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'An unexpected error occurred',
        details: error.toString()
      }),
      {
        status: 500,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        },
      },
    );
  }
});