import { MessageCircle, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  onGetDetailedAnswer?: () => void;
  messageId?: string;
  isWelcomeMessage?: boolean;
  sources?: { title: string; url: string }[];
}

export const ChatMessage = ({ 
  message, 
  isUser, 
  onGetDetailedAnswer, 
  messageId,
  isWelcomeMessage,
  sources 
}: ChatMessageProps) => {
  return (
    <div className={`flex items-start gap-2 sm:gap-3 px-2 sm:px-4 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full shrink-0 ${
          isUser ? "bg-chat-primary" : "bg-chat-secondary"
        }`}
      >
        {isUser ? (
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        ) : (
          <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        )}
      </div>
      <div className="flex flex-col gap-1 sm:gap-2 max-w-[75%] sm:max-w-[80%]">
        <div
          className={`rounded-lg px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base break-words text-left ${
            isUser
              ? "bg-chat-primary text-white"
              : "bg-chat-secondary text-chat-foreground"
          }`}
        >
          <div className="whitespace-pre-line leading-relaxed prose prose-invert max-w-none">
            <ReactMarkdown
              components={{
                a: ({ node, ...props }) => (
                  <a 
                    {...props} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-chat-primary hover:text-chat-primary/80 underline"
                  />
                ),
              }}
            >
              {message}
            </ReactMarkdown>
          </div>
          {!isUser && !isWelcomeMessage && onGetDetailedAnswer && (
            <div className="mt-4 border-t border-gray-700 pt-3">
              <Button 
                variant="link" 
                onClick={onGetDetailedAnswer}
                className="p-0 h-auto text-chat-primary hover:text-chat-primary/80 text-left"
              >
                Get Detailed Answer
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};