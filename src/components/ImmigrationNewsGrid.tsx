
import { Card } from "@/components/ui/card";
import { Newspaper, GraduationCap, BookOpen, Globe2 } from "lucide-react";
import { ImmigrationNewsCard } from "./ImmigrationNewsCard";
import { useEffect, useState } from "react";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
}

interface ImmigrationNewsGridProps {
  news: NewsItem[];
  visaStatus: string;
  onAskQuestion: (question: string) => void;
  isLoading?: boolean;
}

export const ImmigrationNewsGrid = ({ news = [], visaStatus, onAskQuestion, isLoading }: ImmigrationNewsGridProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const displayedNews = Array.isArray(news) ? news.slice(0, 3) : [];

  useEffect(() => {
    if (displayedNews.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % displayedNews.length);
    }, 5000); // Change news every 5 seconds

    return () => clearInterval(interval);
  }, [displayedNews.length]);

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
    <div className="flex flex-col gap-2 max-w-xl mx-auto">
      {displayedNews.length > 0 ? (
        <>
          {/* Mobile view with auto-scrolling */}
          <div className="md:hidden relative overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {displayedNews.map((item, index) => (
                <div key={index} className="w-full flex-shrink-0">
                  <ImmigrationNewsCard news={{
                    title: item.title,
                    description: item.description,
                    url: item.url,
                    imageUrl: item.imageUrl
                  }} />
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

          {/* Desktop view with all articles */}
          <div className="hidden md:flex md:flex-col gap-2">
            {displayedNews.map((item, index) => (
              <ImmigrationNewsCard
                key={index}
                news={{
                  title: item.title,
                  description: item.description,
                  url: item.url,
                  imageUrl: item.imageUrl
                }}
              />
            ))}
          </div>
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
