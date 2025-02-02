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
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {news.length > 0 ? (
        news.map((item, index) => (
          <ImmigrationNewsCard key={index} news={item} />
        ))
      ) : (
        <Card className="col-span-full bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 p-6 text-center">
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