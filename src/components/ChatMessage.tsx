import { MessageCircle, Bot, ExternalLink, Globe } from "lucide-react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

interface Source {
  title: string;
  url: string;
}

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  sources?: Source[];
}

export const ChatMessage = ({ message, isUser, sources }: ChatMessageProps) => {
  // Function to get domain from URL
  const getDomain = (url: string) => {
    try {
      const domain = new URL(url).hostname.replace('www.', '');
      return domain.split('.')[0]; // Get the first part of the domain
    } catch {
      return 'website';
    }
  };

  // Function to get icon based on domain
  const getSourceIcon = (url: string) => {
    const domain = getDomain(url).toLowerCase();
    // You can add more domain-specific icons here
    switch (domain) {
      case 'uscis':
        return '🏛️';
      case 'travel':
        return '✈️';
      case 'studyinthestates':
        return '📚';
      default:
        return '🌐';
    }
  };

  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex items-center justify-center w-8 h-8 rounded-full ${
          isUser ? "bg-chat-primary" : "bg-chat-secondary"
        }`}
      >
        {isUser ? (
          <MessageCircle className="w-5 h-5 text-white" />
        ) : (
          <Bot className="w-5 h-5 text-white" />
        )}
      </div>
      <div className="flex flex-col gap-2 max-w-[80%]">
        <div
          className={`rounded-lg px-4 py-2 ${
            isUser
              ? "bg-chat-primary text-white"
              : "bg-chat-secondary text-chat-foreground"
          }`}
        >
          {message}
        </div>
        {!isUser && sources && sources.length > 0 && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Sources:</p>
            <div className="flex flex-wrap gap-2">
              {sources.map((source, index) => (
                <HoverCard key={index}>
                  <HoverCardTrigger asChild>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1 bg-white dark:bg-gray-700 rounded-full text-sm hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors border border-gray-200 dark:border-gray-600"
                    >
                      <span className="text-lg">{getSourceIcon(source.url)}</span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {getDomain(source.url)}
                      </span>
                    </a>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80">
                    <div className="flex justify-between space-x-4">
                      <div>
                        <h4 className="text-sm font-semibold">{source.title}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {source.url}
                        </p>
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};