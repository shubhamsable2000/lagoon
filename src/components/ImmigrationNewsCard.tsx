
import { Card } from "@/components/ui/card";
import { ExternalLink, Clock } from "lucide-react";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  source?: string;
  author?: string;
}

interface ImmigrationNewsCardProps {
  news: NewsItem;
  onlyImage?: boolean;
}

export const ImmigrationNewsCard = ({ news, onlyImage = false }: ImmigrationNewsCardProps) => {
  // Education/student-focused sample images
  const sampleImages = [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60", // Students studying
    "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&auto=format&fit=crop&q=60", // International classroom
    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&auto=format&fit=crop&q=60", // Student with laptop
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60", // Group study
    "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=800&auto=format&fit=crop&q=60",  // Campus life
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60", // Library
    "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800&auto=format&fit=crop&q=60", // Working on laptop
    "https://images.unsplash.com/photo-1517971071642-34a2d3ecc9cd?w=800&auto=format&fit=crop&q=60", // University campus
    "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=60", // Graduation
    "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop&q=60"  // Reading
  ];

  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  const imageUrl = news.imageUrl || getRandomSampleImage();
  
  if (onlyImage) {
    return (
      <Card className="w-full h-full overflow-hidden relative">
        <div className="absolute inset-0">
          <img 
            src={imageUrl}
            alt={news.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = getRandomSampleImage();
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
        </div>
        <div className="absolute bottom-0 left-0 p-4 text-white">
          <h3 className="text-lg font-bold mb-2 line-clamp-2">{news.title}</h3>
          <p className="text-sm text-white/70 line-clamp-2">{news.description}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="block transition-all duration-300 hover:scale-[1.02]">
      <Card className="glass-morphism overflow-hidden hover:border-chat-primary/50 transition-colors">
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
              <h3 className="text-white text-sm font-medium line-clamp-2">
                {news.title}
              </h3>
              <ExternalLink className="w-3.5 h-3.5 text-chat-primary/70 flex-shrink-0 mt-1" />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
