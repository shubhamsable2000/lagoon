
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Share, 
  Bookmark, 
  ExternalLink, 
  Clock, 
  ChevronLeft, 
  ChevronRight,
  Loader2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  source?: string;
  author?: string;
}

export default function ImmigrationNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [visaStatus, setVisaStatus] = useState<string>("Immigration");
  const [currentPage, setCurrentPage] = useState(1);
  const { toast } = useToast();
  const navigate = useNavigate();
  const itemsPerPage = 6;

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        // If no session, we'll still show generic immigration news
        fetchImmigrationNews("Immigration");
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('visa_status')
        .eq('id', session.user.id)
        .single();

      if (profile?.visa_status) {
        setVisaStatus(profile.visa_status);
        fetchImmigrationNews(profile.visa_status);
      } else {
        fetchImmigrationNews("Immigration");
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
      fetchImmigrationNews("Immigration");
    }
  };

  const fetchImmigrationNews = async (visa: string) => {
    try {
      setIsLoading(true);
      const { data: newsData, error } = await supabase.functions.invoke('fetch-immigration-news', {
        body: { visa_status: visa }
      });
      
      if (error) {
        console.error('Error fetching news:', error);
        toast({
          title: "Error",
          description: "Failed to load immigration news. Please try again later.",
          variant: "destructive"
        });
        return;
      }
      
      if (newsData?.news) {
        setNews(newsData.news.map((item: any) => ({
          title: item.title,
          description: item.description,
          url: item.url,
          imageUrl: item.image_url,
          source: item.source || "Immigration News",
          author: item.author
        })));
      }
    } catch (error) {
      console.error('Error in fetchImmigrationNews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    navigate(-1);
  };

  const handleShare = (newsItem: NewsItem) => {
    if (navigator.share) {
      navigator.share({
        title: newsItem.title,
        text: newsItem.description,
        url: newsItem.url,
      }).catch((error) => console.log('Error sharing:', error));
    } else {
      navigator.clipboard.writeText(newsItem.url);
      toast({
        title: "Link copied",
        description: "News link copied to clipboard",
        duration: 2000,
      });
    }
  };

  const handleBookmark = (newsItem: NewsItem) => {
    toast({
      title: "Article bookmarked",
      description: "This article has been saved to your bookmarks",
      duration: 2000,
    });
  };

  // Calculate pagination
  const totalPages = Math.ceil(news.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = news.slice(startIndex, endIndex);

  return (
    <div className="min-h-screen flex flex-col bg-[#121212]">
      <AppHeader />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={goBack}
              className="mr-2"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-white">
              Immigration Updates for {visaStatus} Holders
            </h1>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 text-chat-primary animate-spin" />
            <span className="ml-3 text-white">Loading immigration updates...</span>
          </div>
        ) : news.length === 0 ? (
          <Card className="p-6 text-center bg-[#221F26] text-white border-gray-800">
            <h2 className="text-xl font-semibold mb-4">No Immigration Updates Available</h2>
            <p className="text-gray-400">
              We're constantly monitoring for new immigration updates relevant to {visaStatus} visa holders. 
              Check back soon for the latest news.
            </p>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentItems.map((item, index) => (
                <Card key={index} className="overflow-hidden bg-[#221F26] border-gray-800 flex flex-col h-full">
                  <div className="aspect-[16/9] relative">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60";
                      }}
                    />
                  </div>
                  
                  <div className="p-5 flex flex-col flex-grow">
                    <div className="flex items-center text-xs text-gray-400 mb-2">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>Recent update</span>
                      {item.source && (
                        <>
                          <span className="mx-1">•</span>
                          <span>{item.source}</span>
                        </>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
                      {item.title}
                    </h3>
                    
                    <p className="text-gray-300 mb-4 flex-grow line-clamp-3">
                      {item.description}
                    </p>
                    
                    <div className="flex justify-between items-center mt-auto pt-3 border-t border-gray-800">
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => handleShare(item)}
                          className="text-gray-400 hover:text-white transition-colors"
                          aria-label="Share article"
                        >
                          <Share className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => handleBookmark(item)}
                          className="text-gray-400 hover:text-white transition-colors"
                          aria-label="Bookmark article"
                        >
                          <Bookmark className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <a 
                        href={item.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center text-chat-primary hover:text-chat-primary/80 transition-colors"
                      >
                        Read More
                        <ExternalLink className="h-4 w-4 ml-1" />
                      </a>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            
            {totalPages > 1 && (
              <Pagination className="mt-8">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        isActive={currentPage === page}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      className={currentPage >= totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
          </>
        )}
      </main>
      
      <AppFooter />
    </div>
  );
}
