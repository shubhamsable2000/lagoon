import { Card } from "@/components/ui/card";
import { Newspaper } from "lucide-react";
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
}

export const ImmigrationNewsGrid = ({ news, visaStatus, onAskQuestion }: ImmigrationNewsGridProps) => {
  // Take only the first 3 news items
  const displayedNews = news.slice(0, 3);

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