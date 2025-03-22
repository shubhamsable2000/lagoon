
import React from "react";
import { Clock, Share, Bookmark, ExternalLink } from "lucide-react";

interface NewsItem {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  source?: string;
  author?: string;
}

interface NewsCardFlipProps {
  news: NewsItem;
  isFlipped: boolean;
  onFlip: () => void;
  onShare: (news: NewsItem) => void;
  onBookmark: (news: NewsItem) => void;
}

export const NewsCardFlip = ({ 
  news, 
  isFlipped, 
  onFlip, 
  onShare, 
  onBookmark 
}: NewsCardFlipProps) => {
  // Collection of sample images if the news item doesn't have one
  const sampleImages = [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=800&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60",
  ];

  const getRandomSampleImage = () => {
    const randomIndex = Math.floor(Math.random() * sampleImages.length);
    return sampleImages[randomIndex];
  };

  return (
    <div className={`flip-card ${isFlipped ? 'flipped' : ''}`} onClick={onFlip}>
      <div className="flip-card-inner">
        {/* Front of card */}
        <div className="flip-card-front">
          <div className="w-full aspect-video relative">
            <img 
              src={news.imageUrl || getRandomSampleImage()} 
              alt={news.title} 
              className="w-full h-full object-cover rounded-t-xl"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = getRandomSampleImage();
              }}
            />
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent">
              <div className="flex items-center text-xs text-gray-400 mb-1">
                <Clock className="h-3 w-3 mr-1" />
                <span>Recent update</span>
                <span className="mx-1">•</span>
                <span>{news.source || "Immigration News"}</span>
              </div>
              <h3 className="text-lg font-bold text-white">
                {news.title}
              </h3>
            </div>
          </div>
        </div>
        
        {/* Back of card (article content) */}
        <div className="flip-card-back bg-[#1e1e1e] rounded-xl">
          <div className="p-4 h-full flex flex-col">
            <h3 className="text-lg font-bold text-white mb-3">
              {news.title}
            </h3>
            
            <div className="flex items-center text-xs text-gray-400 mb-3">
              <Clock className="h-3 w-3 mr-1" />
              <span>Recent update</span>
              <span className="mx-1">•</span>
              <span>{news.source || "Immigration News"}</span>
            </div>
            
            <div className="overflow-y-auto flex-1 text-sm text-gray-300 mb-4">
              <p>{news.description}</p>
            </div>
            
            <div className="flex items-center justify-between mt-2">
              <div className="flex space-x-3">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onShare(news);
                  }} 
                  className="text-gray-400"
                  aria-label="Share"
                >
                  <Share className="h-4 w-4" />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onBookmark(news);
                  }} 
                  className="text-gray-400"
                  aria-label="Bookmark"
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              </div>
              
              <a 
                href={news.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                onClick={(e) => e.stopPropagation()}
                className="bg-white text-black font-medium px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                Read Full Article
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
