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
  // Sample images for fallback
  const sampleImages = [
    "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085"
  ];

  // Get a random sample image
  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  return (
    <a 
      href={news.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-transform hover:scale-[1.02]"
    >
      <Card className="bg-chat-secondary/50 backdrop-blur-sm border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-colors">
        <div className="flex items-center gap-4 p-4">
          <div className="w-24 h-24 sm:w-32 sm:h-32 relative flex-shrink-0 overflow-hidden rounded-lg">
            <img 
              src={news.imageUrl || getRandomSampleImage()} 
              alt={news.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-chat-foreground font-medium text-sm sm:text-base truncate">
                {news.title}
              </h3>
              <ExternalLink className="w-4 h-4 text-chat-primary flex-shrink-0" />
            </div>
          </div>
        </div>
      </Card>
    </a>
  );
};