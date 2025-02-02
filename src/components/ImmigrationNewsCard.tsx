import { Card } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
}

interface ImmigrationNewsCardProps {
  news: NewsItem;
}

export const ImmigrationNewsCard = ({ news }: ImmigrationNewsCardProps) => {
  return (
    <a 
      href={news.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-transform hover:scale-[1.02]"
    >
      <Card className="bg-chat-secondary/50 backdrop-blur-sm border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-colors">
        <div className="flex items-center gap-4 p-4">
          {news.imageUrl && (
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
              <img 
                src={news.imageUrl} 
                alt={news.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-chat-foreground font-medium text-sm sm:text-base truncate">
                {news.title}
              </h3>
              <ExternalLink className="w-4 h-4 text-chat-primary flex-shrink-0" />
            </div>
            <p className="text-gray-400 text-sm mt-1 line-clamp-2">
              {news.description}
            </p>
          </div>
        </div>
      </Card>
    </a>
  );
};