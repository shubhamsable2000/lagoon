import { Card } from "@/components/ui/card";
import { Newspaper, GraduationCap, BookOpen, Globe2 } from "lucide-react";
import { ImmigrationNewsCard } from "./ImmigrationNewsCard";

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

export const ImmigrationNewsGrid = ({ news, visaStatus, onAskQuestion, isLoading }: ImmigrationNewsGridProps) => {
  // Take only the first 3 news items
  const displayedNews = news.slice(0, 3);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 max-w-2xl mx-auto">
        <Card className="bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 p-6 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="flex space-x-4">
              <GraduationCap className="w-6 h-6 text-chat-primary animate-bounce" style={{ animationDelay: '0ms' }} />
              <BookOpen className="w-6 h-6 text-chat-primary animate-bounce" style={{ animationDelay: '150ms' }} />
              <Globe2 className="w-6 h-6 text-chat-primary animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <h3 className="text-white font-medium mb-2 animate-pulse">
              Finding Personalized News For You...
            </h3>
            <p className="text-gray-400 text-sm">
              Curating the latest updates for {visaStatus} visa holders
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 max-w-2xl mx-auto">
      {displayedNews.length > 0 ? (
        displayedNews.map((item, index) => (
          <ImmigrationNewsCard key={index} news={{
            title: item.title,
            description: item.description,
            url: item.url,
            imageUrl: item.imageUrl
          }} />
        ))
      ) : (
        <Card className="bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 p-6 text-center">
          <Newspaper className="w-8 h-8 text-chat-primary mx-auto mb-3" />
          <h3 className="text-white font-medium mb-2">No Recent Updates</h3>
          <p className="text-gray-400 text-sm">
            We're constantly monitoring for new immigration updates. Check back soon for the latest news.
          </p>
        </Card>
      )}
    </div>
  );
};