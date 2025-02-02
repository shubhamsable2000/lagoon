import { Card } from "@/components/ui/card";
import { Newspaper, Info } from "lucide-react";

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
      {/* Visa Status Card */}
      <Card className="bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-all group p-6">
        <div className="flex items-start gap-3">
          <Info className="w-6 h-6 text-chat-primary shrink-0" />
          <div>
            <h3 className="text-lg font-medium text-white mb-2">
              Immigration Updates
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Latest immigration news and updates relevant for {visaStatus} visa holders in the United States.
            </p>
            <button
              onClick={() => onAskQuestion("What are the latest immigration policy changes for " + visaStatus + " visa?")}
              className="text-chat-primary hover:text-chat-primary/80 text-sm font-medium"
            >
              Learn More →
            </button>
          </div>
        </div>
      </Card>

      {/* News Cards */}
      {news.length > 0 ? (
        news.map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Card className="h-full bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-all group p-6">
              <div className="flex items-start gap-3">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                ) : (
                  <Newspaper className="w-6 h-6 text-chat-primary shrink-0" />
                )}
                <div>
                  <h3 className="font-medium text-white group-hover:text-chat-primary transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            </Card>
          </a>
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