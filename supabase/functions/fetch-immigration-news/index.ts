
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
    if (req.method !== 'POST') {
      throw new Error('Method not allowed');
    }

    const { visa_status } = await req.json();
    
    if (!visa_status) {
      console.error('Missing visa_status in request');
      return new Response(
        JSON.stringify({ error: 'Visa status is required' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('Fetching news for visa status:', visa_status);

    const query = `Find exactly 10 latest immigration news and policy updates from the United States that are relevant for ${visa_status} visa holders. Focus on official announcements, policy changes, and important updates from USCIS, DHS, or other government sources. Format the response as a JSON array with exactly 10 items, each containing title (max 100 chars), description (max 200 chars), url, and image_url fields.`;

    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY');
    if (!perplexityApiKey) {
      throw new Error('PERPLEXITY_API_KEY is not set');
    }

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
            content: 'You are a helpful assistant that finds and summarizes immigration news. Always provide real, factual news from reliable sources. Format responses as a clean JSON array with exactly 10 news items.'
          },
          {
            role: 'user',
            content: query
          }
        ],
        temperature: 0.2,
        max_tokens: 2000,
      }),
    });

    if (!perplexityResponse.ok) {
      console.error('Perplexity API error:', await perplexityResponse.text());
      throw new Error('Failed to fetch news from Perplexity API');
    }

    const perplexityData = await perplexityResponse.json();
    console.log('Received Perplexity response:', perplexityData);

    // Sample images for fallback
    const sampleImages = [
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1517971071642-34a2d3ecc9cd?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=60"
    ];

    let newsContent = perplexityData.choices?.[0]?.message?.content;
    if (!newsContent) {
      throw new Error('Invalid response format from Perplexity API');
    }

    // Clean and parse the JSON content
    let newsItems;
    try {
      // Remove any markdown code block syntax and clean the string
      if (typeof newsContent === 'string') {
        newsContent = newsContent.replace(/```json\n?|\n?```/g, '').trim();
        // Remove any trailing commas before closing brackets/braces
        newsContent = newsContent.replace(/,(\s*[\]}])/g, '$1');
        newsItems = JSON.parse(newsContent);
      } else {
        newsItems = newsContent;
      }

      if (!Array.isArray(newsItems)) {
        throw new Error('News items must be an array');
      }

      // Format and validate each news item
      const formattedNews = newsItems.slice(0, 10).map((item, index) => ({
        title: String(item.title || 'Immigration Update').slice(0, 100),
        description: String(item.description || 'Latest immigration news update').slice(0, 200),
        url: item.url || 'https://www.uscis.gov',
        image_url: item.image_url || sampleImages[index % sampleImages.length]
      }));

      return new Response(
        JSON.stringify({ news: formattedNews }),
        {
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json' 
          },
        },
      );
    } catch (error) {
      console.error('Error parsing news content:', newsContent);
      console.error('Parse error:', error);
      throw new Error(`Failed to parse news data: ${error.message}`);
    }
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
