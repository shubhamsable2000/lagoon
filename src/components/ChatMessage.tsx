import { MessageCircle, Bot, ExternalLink } from "lucide-react";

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
          <div className="text-sm text-gray-400">
            <p className="font-semibold mb-1">Sources:</p>
            <ul className="space-y-1">
              {sources.map((source, index) => (
                <li key={index} className="flex items-center gap-1">
                  <ExternalLink className="w-3 h-3" />
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-chat-primary transition-colors"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};