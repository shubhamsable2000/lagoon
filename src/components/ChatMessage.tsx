import { MessageCircle, Bot, Share2, RefreshCw, ThumbsUp, ThumbsDown, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  onGetDetailedAnswer?: () => void;
  messageId?: string;
  isWelcomeMessage?: boolean;
  sources?: { title: string; url: string }[];
  onRewrite?: () => void;
}

export const ChatMessage = ({ 
  message, 
  isUser, 
  onGetDetailedAnswer, 
  messageId,
  isWelcomeMessage,
  sources,
  onRewrite
}: ChatMessageProps) => {
  const [liked, setLiked] = useState<boolean | null>(null);
  const { toast } = useToast();

  // Function to convert URLs to clickable links
  const renderMessageWithLinks = (text: string) => {
    const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts = text.split(markdownLinkRegex);
    
    return parts.map((part, index) => {
      if (index % 3 === 0) {
        return part;
      } else if (index % 3 === 1) {
        const url = parts[index + 1];
        return (
          <a
            key={index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-chat-primary hover:text-chat-primary/80 underline"
          >
            {part}
          </a>
        );
      }
      return null;
    });
  };

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}/shared-response/${messageId}`;
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link copied!",
        description: "Share this link with others to show them this response.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy share link.",
        variant: "destructive",
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast({
        title: "Copied!",
        description: "Response copied to clipboard.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy response.",
        variant: "destructive",
      });
    }
  };

  const handleLike = () => {
    setLiked(true);
    toast({
      title: "Thanks for your feedback!",
      description: "We're glad this response was helpful.",
    });
  };

  const handleDislike = () => {
    setLiked(false);
    toast({
      title: "Thanks for your feedback!",
      description: "We'll work on improving our responses.",
    });
  };

  return (
    <div className={`flex items-start gap-2 sm:gap-3 px-0 sm:px-4 w-full ${isUser ? "flex-row-reverse" : ""}`}>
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
      <div className="flex flex-col gap-1 sm:gap-2 w-full max-w-[85%] sm:max-w-[80%]">
        <div
          className={`rounded-lg px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base break-words text-left ${
            isUser
              ? "bg-chat-primary text-white"
              : "bg-chat-secondary text-chat-foreground"
          }`}
        >
          <div className="whitespace-pre-line leading-relaxed prose prose-invert max-w-none">
            {renderMessageWithLinks(message)}
          </div>
          {!isUser && (
            <>
              {!isWelcomeMessage && onGetDetailedAnswer && (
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
              <div className="mt-4 border-t border-gray-700 pt-3">
                <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleShare}
                    className="h-8 px-2 text-xs sm:text-sm text-gray-400 hover:text-white"
                  >
                    <Share2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                    Share
                  </Button>
                  {onRewrite && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onRewrite}
                      className="h-8 px-2 text-xs sm:text-sm text-gray-400 hover:text-white"
                    >
                      <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                      Rewrite
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLike}
                    className={`h-8 px-2 text-xs sm:text-sm text-gray-400 hover:text-white ${liked === true ? 'text-green-500' : ''}`}
                  >
                    <ThumbsUp className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                    Like
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDislike}
                    className={`h-8 px-2 text-xs sm:text-sm text-gray-400 hover:text-white ${liked === false ? 'text-red-500' : ''}`}
                  >
                    <ThumbsDown className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                    Dislike
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="h-8 px-2 text-xs sm:text-sm text-gray-400 hover:text-white"
                  >
                    <Copy className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                    Copy
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};