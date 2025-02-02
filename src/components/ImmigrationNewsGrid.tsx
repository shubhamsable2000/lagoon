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
  visaInfo: {
    description: string;
    commonQuestions: string[];
  };
  onAskQuestion: (question: string) => void;
}

export const ImmigrationNewsGrid = ({ news, visaStatus, visaInfo, onAskQuestion }: ImmigrationNewsGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Visa Info Card */}
      <Card className="bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-all group p-6">
        <div className="flex items-start gap-3">
          <Info className="w-6 h-6 text-chat-primary shrink-0" />
          <div>
            <h3 className="text-lg font-medium text-white mb-2">
              {visaStatus} Guide
            </h3>
            <p className="text-gray-400 text-sm mb-4 line-clamp-2">
              {visaInfo.description}
            </p>
            <button
              onClick={() => onAskQuestion("Tell me more about " + visaStatus + " visa")}
              className="text-chat-primary hover:text-chat-primary/80 text-sm font-medium"
            >
              Learn More →
            </button>
          </div>
        </div>
      </Card>

      {/* News Cards */}
      {news.map((item, index) => (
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
      ))}

      {/* Quick Questions Card */}
      <Card className="bg-chat-secondary/30 backdrop-blur-xl border-gray-800/30 overflow-hidden hover:border-chat-primary/50 transition-all p-6">
        <h3 className="text-lg font-medium text-white mb-3 flex items-center gap-2">
          <Info className="w-5 h-5 text-chat-primary" />
          Quick Questions
        </h3>
        <div className="space-y-2">
          {visaInfo.commonQuestions.slice(0, 3).map((question, index) => (
            <button
              key={index}
              onClick={() => onAskQuestion(question)}
              className="w-full text-left text-sm text-gray-300 hover:text-chat-primary transition-colors py-1"
            >
              {question}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
};