
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Clock, ExternalLink, Share, Bookmark, ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  source?: string;
  author?: string;
}

interface FlipboardNewsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  news: NewsItem[];
  visaStatus: string;
  isLoading?: boolean;
}

export const FlipboardNewsModal = ({
  open,
  onOpenChange,
  news,
  visaStatus,
  isLoading,
}: FlipboardNewsModalProps) => {
  const [activeNews, setActiveNews] = useState<NewsItem[]>(news || []);
  const { toast } = useToast();

  useEffect(() => {
    if (news && news.length > 0) {
      setActiveNews(news);
    }
  }, [news]);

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

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl bg-[#121212] text-white border-gray-800">
          <div className="flex justify-center items-center p-20">
            <div className="flex space-x-3">
              <div className="h-3 w-3 rounded-full bg-chat-primary animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="h-3 w-3 rounded-full bg-chat-primary animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="h-3 w-3 rounded-full bg-chat-primary animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (activeNews.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl bg-[#121212] text-white border-gray-800">
          <div className="text-center p-10">
            <h2 className="text-xl font-semibold mb-4">No Immigration Updates Available</h2>
            <p className="text-gray-400">
              We're constantly monitoring for new immigration updates relevant to {visaStatus} visa holders. 
              Check back soon for the latest news.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl p-0 bg-[#121212] text-white border-gray-800 overflow-hidden">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-xl font-semibold">Immigration Updates for {visaStatus} Holders</h2>
        </div>
        
        <div className="p-4">
          <Carousel className="w-full" opts={{ loop: true }}>
            <CarouselContent>
              {activeNews.map((item, index) => (
                <CarouselItem key={index} className="md:basis-1/1">
                  <div className="grid md:grid-cols-2 gap-4 h-full">
                    <div className="relative aspect-square md:aspect-auto overflow-hidden rounded-xl">
                      <img 
                        src={item.imageUrl} 
                        alt={item.title}
                        className="absolute h-full w-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      <div className="absolute bottom-0 left-0 p-4">
                        <h3 className="text-2xl font-bold text-white mb-2">{item.title}</h3>
                        <p className="text-sm text-gray-300">
                          {item.source ? item.source : "Immigration News"} {item.author ? `• By ${item.author}` : ""}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col h-full">
                      <div className="flex items-center text-gray-400 text-sm mb-4">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>Published recently</span>
                      </div>
                      
                      <div className="prose prose-invert mb-6 flex-grow">
                        <p className="text-gray-300 line-clamp-[12]">{item.description}</p>
                      </div>
                      
                      <div className="border-t border-gray-800 pt-4 mt-auto">
                        <div className="flex justify-between items-center">
                          <div className="flex space-x-4">
                            <button 
                              onClick={() => handleShare(item)}
                              className="text-gray-400 hover:text-white transition-colors flex items-center"
                            >
                              <Share className="h-5 w-5 mr-1" />
                              <span className="text-sm">Share</span>
                            </button>
                            <button 
                              onClick={() => handleBookmark(item)}
                              className="text-gray-400 hover:text-white transition-colors flex items-center"
                            >
                              <Bookmark className="h-5 w-5 mr-1" />
                              <span className="text-sm">Save</span>
                            </button>
                          </div>
                          
                          <a 
                            href={item.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-chat-primary/90 hover:bg-chat-primary text-black font-medium px-4 py-2 rounded-lg flex items-center transition-colors"
                          >
                            Read Full Article
                            <ExternalLink className="h-4 w-4 ml-2" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="absolute -bottom-4 left-0 right-0 flex justify-center pb-8">
              <div className="flex space-x-1">
                {activeNews.map((_, index) => (
                  <div 
                    key={index} 
                    className={`h-1.5 rounded-full bg-white/50 w-8`}
                  />
                ))}
              </div>
            </div>
            <CarouselPrevious className="left-4 bg-black/70 text-white border-none hover:bg-black/90" />
            <CarouselNext className="right-4 bg-black/70 text-white border-none hover:bg-black/90" />
          </Carousel>
        </div>
      </DialogContent>
    </Dialog>
  );
};
