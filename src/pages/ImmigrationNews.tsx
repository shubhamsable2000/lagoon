
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { ArrowLeft, ExternalLink, Clock, Share, Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { useIsMobile } from "@/hooks/use-mobile";
import { MobileNavBar } from "@/components/MobileNavBar";
import { NewsCardFlip } from "@/components/NewsCardFlip";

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
  const [mobileArticleIndex, setMobileArticleIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const itemsPerPage = isMobile ? 1 : 9; // Show 1 on mobile, 9 (3x3 grid) on desktop
  const touchStartY = useRef(0);
  const flipCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        fetchImmigrationNews("Immigration");
        return;
      }

      const { data: profile } = await supabase.from('profiles').select('visa_status').eq('id', session.user.id).single();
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
        body: {
          visa_status: visa
        }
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
        url: newsItem.url
      }).catch(error => console.log('Error sharing:', error));
    } else {
      navigator.clipboard.writeText(newsItem.url);
      toast({
        title: "Link copied",
        description: "News link copied to clipboard",
        duration: 2000
      });
    }
  };

  const handleBookmark = (newsItem: NewsItem) => {
    toast({
      title: "Article bookmarked",
      description: "This article has been saved to your bookmarks",
      duration: 2000
    });
  };

  const totalPages = Math.ceil(news.length / (isMobile ? 1 : itemsPerPage));
  const startIndex = (currentPage - 1) * (isMobile ? 1 : itemsPerPage);
  const endIndex = startIndex + (isMobile ? 1 : itemsPerPage);
  const currentItems = news.slice(startIndex, endIndex);

  const goToNextArticle = () => {
    if (mobileArticleIndex < news.length - 1) {
      setIsFlipped(false);
      setTimeout(() => {
        setMobileArticleIndex(mobileArticleIndex + 1);
      }, 300); // Wait for flip back animation to complete
    }
  };

  const goToPrevArticle = () => {
    if (mobileArticleIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        setMobileArticleIndex(mobileArticleIndex - 1);
      }, 300); // Wait for flip back animation to complete
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touchY = e.touches[0].clientY;
    const diff = touchStartY.current - touchY;
    
    // Prevent default to stop scrolling when in flip mode
    if (Math.abs(diff) > 30) {
      e.preventDefault();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchY;
    
    // Threshold for swipe
    if (Math.abs(diff) > 50) {
      if (diff > 0 && mobileArticleIndex < news.length - 1) {
        // Swipe up, next article
        goToNextArticle();
      } else if (diff < 0 && mobileArticleIndex > 0) {
        // Swipe down, previous article
        goToPrevArticle();
      }
    }
  };

  const toggleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const sampleImages = [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60",
  ];

  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#121212]">
        <AppHeader />
        <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin h-8 w-8 border-2 border-white border-t-transparent rounded-full"></div>
            <span className="ml-3 text-white">Loading immigration updates...</span>
          </div>
        </main>
        {isMobile && <MobileNavBar />}
        <AppFooter />
      </div>
    );
  }

  if (news.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#121212]">
        <AppHeader />
        <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
          <div className="p-6 text-center bg-[#1e1e1e] text-white rounded-lg border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">No Immigration Updates Available</h2>
            <p className="text-gray-400">
              We're constantly monitoring for new immigration updates relevant to {visaStatus} visa holders. 
              Check back soon for the latest news.
            </p>
          </div>
        </main>
        {isMobile && <MobileNavBar />}
        <AppFooter />
      </div>
    );
  }

  const currentMobileArticle = news[mobileArticleIndex];

  return (
    <div className="min-h-screen flex flex-col bg-[#121212]">
      <AppHeader />
      
      <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center py-[28px] px-0">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={goBack} 
              className="mr-3"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl md:text-2xl font-bold text-white">
              Immigration Updates for {isMobile ? '' : visaStatus} Holders
            </h1>
          </div>
        </div>

        {isMobile && (
          <div className="md:hidden">
            <div 
              ref={flipCardRef}
              className={`flip-card ${isFlipped ? 'flipped' : ''}`}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onClick={toggleFlip}
            >
              <div className="flip-card-inner">
                {/* Front of card */}
                <div className="flip-card-front">
                  <div className="w-full aspect-video relative">
                    <img 
                      src={currentMobileArticle.imageUrl || getRandomSampleImage()} 
                      alt={currentMobileArticle.title} 
                      className="w-full h-full object-cover rounded-t-xl"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = getRandomSampleImage();
                      }}
                    />
                    <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
                      <div className="flex items-center text-xs text-gray-400 mb-1">
                        <Clock className="h-3 w-3 mr-1" />
                        <span>Recent update</span>
                        <span className="mx-1">•</span>
                        <span>{currentMobileArticle.source || "Immigration News"}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">
                        {currentMobileArticle.title}
                      </h3>
                    </div>
                  </div>
                </div>
                
                {/* Back of card (article content) */}
                <div className="flip-card-back bg-[#1e1e1e] rounded-xl">
                  <div className="p-4 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-white mb-3">
                      {currentMobileArticle.title}
                    </h3>
                    
                    <div className="flex items-center text-xs text-gray-400 mb-3">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>Recent update</span>
                      <span className="mx-1">•</span>
                      <span>{currentMobileArticle.source || "Immigration News"}</span>
                    </div>
                    
                    <div className="overflow-y-auto flex-1 text-sm text-gray-300 mb-4">
                      <p>{currentMobileArticle.description}</p>
                    </div>
                    
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex space-x-3">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleShare(currentMobileArticle);
                          }} 
                          className="text-gray-400"
                          aria-label="Share"
                        >
                          <Share className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleBookmark(currentMobileArticle);
                          }} 
                          className="text-gray-400"
                          aria-label="Bookmark"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <a 
                        href={currentMobileArticle.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white text-black font-medium px-4 py-2 rounded-lg flex items-center transition-colors"
                      >
                        Read Full Article
                        <ExternalLink className="h-3 w-3 ml-1" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-4 px-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={goToPrevArticle}
                disabled={mobileArticleIndex === 0}
                className={mobileArticleIndex === 0 ? "opacity-50" : ""}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              
              <span className="text-gray-400 text-sm">
                {mobileArticleIndex + 1} of {news.length}
              </span>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={goToNextArticle}
                disabled={mobileArticleIndex === news.length - 1}
                className={mobileArticleIndex === news.length - 1 ? "opacity-50" : ""}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </div>
          </div>
        )}

        {!isMobile && (
          <>
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentItems.map((item, index) => (
                <div key={index} className="rounded-xl overflow-hidden bg-[#1e1e1e] flex flex-col">
                  <div className="w-full aspect-video">
                    <img 
                      src={item.imageUrl || getRandomSampleImage()} 
                      alt={item.title} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = getRandomSampleImage();
                      }}
                    />
                  </div>
                  
                  <div className="flex flex-col p-3 pb-1">
                    <div className="flex items-center text-xs text-gray-400 mb-1">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>Recent update</span>
                      <span className="mx-1">•</span>
                      <span>{item.source || "Immigration News"}</span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-white mb-1 line-clamp-2">
                      {item.title}
                    </h3>
                    
                    <p className="text-sm text-gray-300 mb-2 line-clamp-2">
                      {item.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => handleShare(item)} 
                          className="text-gray-400"
                          aria-label="Share"
                        >
                          <Share className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleBookmark(item)} 
                          className="text-gray-400"
                          aria-label="Bookmark"
                        >
                          <Bookmark className="h-4 w-4" />
                        </button>
                      </div>
                      
                      <a 
                        href={item.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex items-center text-white text-sm font-medium hover:text-gray-200 transition-colors"
                      >
                        Read More
                        <ExternalLink className="h-3 w-3 ml-1" />
                      </a>
                    </div>
                  </div>
                </div>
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
                  
                  {Array.from({length: totalPages}, (_, i) => i + 1).map(page => (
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
      
      <div className="md:hidden">
        <MobileNavBar />
      </div>
      
      <AppFooter />
    </div>
  );
}
