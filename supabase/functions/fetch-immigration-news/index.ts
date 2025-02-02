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
    const query = `Find exactly 3 latest immigration news and policy updates from the United States that are relevant for ${visa_status} visa holders. Focus on official announcements, policy changes, and important updates from USCIS, DHS, or other government sources. For each news item, provide a title (max 100 characters), a brief description (max 200 characters), a URL to the source, and a relevant image URL. Format the response as a JSON array with exactly 3 items, each containing title, description, url, and image_url fields. Make sure all URLs are valid and point to official sources or reputable news websites.`;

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
            content: 'You are a helpful assistant that finds and summarizes immigration news. Always provide real, factual news from reliable sources with relevant images. Format responses as structured JSON data with exactly 3 news items.'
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
      console.error('Perplexity API error:', await perplexityResponse.text());
      throw new Error('Failed to fetch news from Perplexity API');
    }

    const perplexityData = await perplexityResponse.json();
    console.log('Received Perplexity response:', perplexityData);

    if (!perplexityData.choices?.[0]?.message?.content) {
      throw new Error('Invalid response format from Perplexity API');
    }

    // Parse the response to extract news items
    let newsContent = perplexityData.choices[0].message.content;
    console.log('Raw news content:', newsContent);
    
    // Default sample images
    const sampleImages = [
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=60"
    ];

    // Parse and validate news items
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

      // Format and validate each news item (limit to 3)
      const formattedNews = newsItems.slice(0, 3).map((item, index) => ({
        title: String(item.title || 'Immigration Update').slice(0, 100),
        description: String(item.description || 'Latest immigration news update').slice(0, 200),
        url: item.url || 'https://www.uscis.gov',
        image_url: item.image_url || sampleImages[index % sampleImages.length]
      }));

      console.log('Formatted news:', formattedNews);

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
      console.error('Error parsing news items:', error);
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