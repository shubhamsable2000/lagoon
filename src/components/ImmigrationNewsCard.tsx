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
  // Education/student-focused sample images
  const sampleImages = [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60", // Students studying
    "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&auto=format&fit=crop&q=60", // International classroom
    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&auto=format&fit=crop&q=60", // Student with laptop
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60", // Group study
    "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=800&auto=format&fit=crop&q=60"  // Campus life
  ];

  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  const imageUrl = news.imageUrl || getRandomSampleImage();

  return (
    <a 
      href={news.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block transition-all duration-300 hover:scale-[1.02]"
    >
      <Card className="bg-chat-secondary/30 backdrop-blur-sm border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-colors">
        <div className="flex items-center gap-3 p-3">
          <div className="w-16 h-16 relative flex-shrink-0 overflow-hidden rounded-lg">
            <img 
              src={imageUrl}
              alt={news.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = getRandomSampleImage();
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-chat-foreground text-sm font-medium line-clamp-2">
                {news.title}
              </h3>
              <ExternalLink className="w-3.5 h-3.5 text-chat-primary/70 flex-shrink-0 mt-1" />
            </div>
          </div>
        </div>
      </Card>
    </a>
  );
};