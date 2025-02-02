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
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop&q=60"
  ];

  // Get a random sample image
  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  // Ensure we have a valid image URL
  const imageUrl = news.imageUrl || getRandomSampleImage();
  console.log('Using image URL:', imageUrl); // Debug log

  return (
    <a 
      href={news.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-transform hover:scale-[1.02]"
    >
      <Card className="bg-chat-secondary/50 backdrop-blur-sm border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-colors">
        <div className="flex items-center gap-4 p-4">
          <div className="w-20 h-20 sm:w-24 sm:h-24 relative flex-shrink-0 overflow-hidden rounded-lg">
            <img 
              src={imageUrl}
              alt={news.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                console.log('Image load error, using fallback');
                const target = e.target as HTMLImageElement;
                target.src = getRandomSampleImage();
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-chat-foreground font-medium text-sm sm:text-base line-clamp-2">
                {news.title}
              </h3>
              <ExternalLink className="w-4 h-4 text-chat-primary flex-shrink-0 mt-1" />
            </div>
          </div>
        </div>
      </Card>
    </a>
  );
};