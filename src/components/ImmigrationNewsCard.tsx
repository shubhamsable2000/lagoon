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
  // Default image URL for news items without images
  const defaultImageUrl = "https://images.unsplash.com/photo-1550645612-83f5d594b671?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80";

  return (
    <a 
      href={news.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-transform hover:scale-[1.02]"
    >
      <Card className="bg-chat-secondary/50 backdrop-blur-sm border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-colors">
        <div className="w-full h-40 relative overflow-hidden">
          <img 
            src={news.imageUrl || defaultImageUrl} 
            alt={news.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>
        <div className="p-4">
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
      </Card>
    </a>
  );
};