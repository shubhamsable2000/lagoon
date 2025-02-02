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

  // Get a random sample image
  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  // Ensure we have a valid image URL
  const imageUrl = news.imageUrl || getRandomSampleImage();
  console.log('Using image URL:', imageUrl);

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