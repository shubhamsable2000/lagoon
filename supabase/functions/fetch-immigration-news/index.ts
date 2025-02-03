import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      headers: corsHeaders,
      status: 204
    });
  }

  try {
    // Validate request method
    if (req.method !== 'POST') {
      throw new Error('Method not allowed');
    }

    const { visa_status } = await req.json();
    
    if (!visa_status) {
      console.error('Missing visa_status in request');
      return new Response(
        JSON.stringify({ 
          error: 'Visa status is required',
          news: [] // Return empty array instead of error for graceful degradation
        }),
        { 
          status: 200, // Changed from 400 to 200 to prevent fetch errors
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Fetching news for visa status:', visa_status);

    // Sample news data for graceful degradation
    const sampleNews = [
      {
        title: "Latest USCIS Updates",
        description: "Recent changes in immigration policies and procedures that may affect your visa status.",
        url: "https://www.uscis.gov/news",
        image_url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644"
      },
      {
        title: "Immigration Policy Changes",
        description: "Important updates and modifications to current immigration regulations.",
        url: "https://www.uscis.gov/policy-manual",
        image_url: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b"
      },
      {
        title: "Visa Processing Updates",
        description: "Latest information about visa processing times and procedures.",
        url: "https://www.uscis.gov/processing-times",
        image_url: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846"
      }
    ];

    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      console.error('PERPLEXITY_API_KEY not found, returning sample news');
      return new Response(
        JSON.stringify({ news: sampleNews }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200
        }
      );
    }

    try {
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
              content: 'You are a helpful assistant that finds and summarizes immigration news. Always provide real, factual news from reliable sources with relevant images. Format responses as structured JSON data with exactly 3 news items.'
            },
            {
              role: 'user',
              content: `Find exactly 3 latest immigration news and policy updates from the United States that are relevant for ${visa_status} visa holders. Focus on official announcements, policy changes, and important updates from USCIS, DHS, or other government sources. For each news item, provide a title (max 100 characters), a brief description (max 200 characters), a URL to the source, and a relevant image URL.`
            }
          ],
          temperature: 0.2,
          max_tokens: 1000,
        }),
      });

      if (!perplexityResponse.ok) {
        console.error('Perplexity API error:', await perplexityResponse.text());
        return new Response(
          JSON.stringify({ news: sampleNews }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        );
      }

      const perplexityData = await perplexityResponse.json();
      console.log('Received Perplexity response:', perplexityData);

      let newsContent = perplexityData.choices?.[0]?.message?.content;
      if (!newsContent) {
        return new Response(
          JSON.stringify({ news: sampleNews }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        );
      }

      let newsItems;
      try {
        if (typeof newsContent === 'string') {
          newsContent = newsContent.replace(/```json\n?|\n?```/g, '');
          newsItems = JSON.parse(newsContent);
        } else {
          newsItems = newsContent;
        }

        if (!Array.isArray(newsItems)) {
          throw new Error('News items must be an array');
        }

        const formattedNews = newsItems.slice(0, 3).map((item, index) => ({
          title: String(item.title || 'Immigration Update').slice(0, 100),
          description: String(item.description || 'Latest immigration news update').slice(0, 200),
          url: item.url || 'https://www.uscis.gov',
          image_url: item.image_url || sampleNews[index % sampleNews.length].image_url
        }));

        return new Response(
          JSON.stringify({ news: formattedNews }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        );
      } catch (error) {
        console.error('Error parsing news items:', error);
        return new Response(
          JSON.stringify({ news: sampleNews }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
          }
        );
      }
    } catch (error) {
      console.error('Error fetching from Perplexity:', error);
      return new Response(
        JSON.stringify({ news: sampleNews }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200
        }
      );
    }
  } catch (error) {
    console.error('Error in fetch-immigration-news function:', error);
    return new Response(
      JSON.stringify({ 
        news: [], // Return empty array instead of error
        error: error.message || 'An unexpected error occurred'
      }),
      {
        status: 200, // Changed from 500 to 200 to prevent fetch errors
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});