import { Bot, User, ExternalLink, Search, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { useState, useEffect } from "react";
import { BrowserPreview } from "./BrowserPreview";
import { useMediaQuery } from "@/hooks/use-mobile";

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  onGetDetailedAnswer?: () => void;
  onRewrite?: () => void;
  isWelcomeMessage?: boolean;
  messageId?: string;
}

export const ChatMessage = ({
  message,
  isUser,
  onGetDetailedAnswer,
  onRewrite,
  isWelcomeMessage,
  messageId,
}: ChatMessageProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const url = e.currentTarget.href;
    
    if (isDesktop) {
      setPreviewUrl(url);
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <>
      <div className="flex items-start space-x-3">
        <div className="w-6 h-6 mt-1">
          {isUser ? (
            <User className="w-full h-full text-chat-primary" />
          ) : (
            <Bot className="w-full h-full text-chat-primary" />
          )}
        </div>
        <div className={`flex-1 overflow-hidden ${isUser ? "" : "space-y-4"}`}>
          <div
            className={`bg-chat-secondary/80 backdrop-blur-sm rounded-lg p-4 shadow-lg border ${
              isUser ? "border-chat-primary/50" : "border-gray-800/50"
            }`}
          >
            <ReactMarkdown
              components={{
                a: ({ node, ...props }) => (
                  <a
                    {...props}
                    className="text-chat-primary hover:underline inline-flex items-center gap-1"
                    onClick={handleLinkClick}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {props.children}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ),
              }}
            >
              {message}
            </ReactMarkdown>
          </div>
          {!isUser && !isWelcomeMessage && (
            <div className="flex items-center gap-2">
              {onGetDetailedAnswer && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onGetDetailedAnswer}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  <Search className="w-3.5 h-3.5 mr-1" />
                  Get Detailed Answer
                </Button>
              )}
              {onRewrite && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRewrite}
                  className="text-xs text-gray-400 hover:text-white"
                >
                  <RefreshCcw className="w-3.5 h-3.5 mr-1" />
                  Rewrite Response
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      {previewUrl && (
        <BrowserPreview url={previewUrl} onClose={() => setPreviewUrl(null)} />
      )}
    </>
  );
};