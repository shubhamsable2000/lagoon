
import { Card } from "@/components/ui/card";
import { Newspaper, GraduationCap, BookOpen, Globe2 } from "lucide-react";
import { ImmigrationNewsCard } from "./ImmigrationNewsCard";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { FlipboardNewsModal } from "./FlipboardNewsModal";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  source?: string;
  author?: string;
}

interface ImmigrationNewsGridProps {
  news: NewsItem[];
  visaStatus: string;
  onAskQuestion: (question: string) => void;
  isLoading?: boolean;
}

export const ImmigrationNewsGrid = ({ news, visaStatus, onAskQuestion, isLoading }: ImmigrationNewsGridProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const displayedNews = news.slice(0, 3);

  useEffect(() => {
    if (displayedNews.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % displayedNews.length);
    }, 5000); // Change news every 5 seconds

    return () => clearInterval(interval);
  }, [displayedNews.length]);

  const handleOpenFlipboard = () => {
    setIsNewsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 max-w-xl mx-auto">
        <Card className="bg-chat-secondary/30 backdrop-blur-sm border-gray-800/30 p-4 text-center">
          <div className="flex flex-col items-center space-y-3">
            <div className="flex space-x-3">
              <GraduationCap className="w-5 h-5 text-chat-primary animate-bounce" style={{ animationDelay: '0ms' }} />
              <BookOpen className="w-5 h-5 text-chat-primary animate-bounce" style={{ animationDelay: '150ms' }} />
              <Globe2 className="w-5 h-5 text-chat-primary animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <h3 className="text-white text-sm font-medium mb-1 animate-pulse">
              Finding Personalized News For You...
            </h3>
            <p className="text-gray-400 text-xs">
              Curating the latest updates for {visaStatus} visa holders
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-w-xl mx-auto">
      {displayedNews.length > 0 ? (
        <>
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-lg font-semibold text-white">Latest Immigration Updates</h3>
            <Button 
              variant="ghost"
              size="sm"
              className="text-chat-primary hover:text-chat-primary/80 hover:bg-chat-primary/10"
              onClick={handleOpenFlipboard}
            >
              View All
            </Button>
          </div>

          {/* Mobile view with auto-scrolling */}
          <div className="md:hidden relative overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {displayedNews.map((item, index) => (
                <div key={index} className="w-full flex-shrink-0">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">
                    <ImmigrationNewsCard news={item} onlyImage={true} />
                  </div>
                </div>
              ))}
            </div>
            {displayedNews.length > 1 && (
              <div className="flex justify-center mt-2 gap-1">
                {displayedNews.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      index === currentIndex ? 'w-4 bg-chat-primary' : 'w-1 bg-white/30'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Desktop view with grid layout */}
          <div className="hidden md:grid md:grid-cols-3 gap-4">
            {displayedNews.map((item, index) => (
              <div key={index} className="aspect-[4/3] overflow-hidden rounded-xl" onClick={handleOpenFlipboard}>
                <ImmigrationNewsCard news={item} onlyImage={true} />
              </div>
            ))}
          </div>
          
          <FlipboardNewsModal
            open={isNewsModalOpen}
            onOpenChange={setIsNewsModalOpen}
            news={news}
            visaStatus={visaStatus}
            isLoading={false}
          />
        </>
      ) : (
        <Card className="bg-chat-secondary/30 backdrop-blur-sm border-gray-800/30 p-4 text-center">
          <Newspaper className="w-6 h-6 text-chat-primary mx-auto mb-2" />
          <h3 className="text-white text-sm font-medium mb-1">No Recent Updates</h3>
          <p className="text-gray-400 text-xs">
            We're constantly monitoring for new immigration updates. Check back soon for the latest news.
          </p>
        </Card>
      )}
    </div>
  );
};
