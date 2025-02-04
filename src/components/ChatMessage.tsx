```typescript
import { MessageCircle, Share2, RefreshCw, ThumbsUp, ThumbsDown, Copy, Bot } from "lucide-react";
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

  const renderList = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    const processed: { type: 'text' | 'list'; content: string[] }[] = [];
    let currentBlock: { type: 'text' | 'list'; content: string[] } = { type: 'text', content: [] };

    lines.forEach(line => {
      const numberMatch = line.match(/^(\d+)\.\s(.+)/);
      
      if (numberMatch) {
        // If we were collecting text and find a number, start a new list block
        if (currentBlock.type === 'text' && currentBlock.content.length > 0) {
          processed.push(currentBlock);
          currentBlock = { type: 'list', content: [] };
        }
        // If we weren't already in a list, start one
        if (currentBlock.type !== 'list') {
          currentBlock = { type: 'list', content: [] };
        }
        currentBlock.content.push(line);
      } else {
        // If we were in a list and find text, start a new text block
        if (currentBlock.type === 'list' && currentBlock.content.length > 0) {
          processed.push(currentBlock);
          currentBlock = { type: 'text', content: [] };
        }
        // If we weren't already in text, start one
        if (currentBlock.type !== 'text') {
          currentBlock = { type: 'text', content: [] };
        }
        currentBlock.content.push(line);
      }
    });

    // Don't forget the last block
    if (currentBlock.content.length > 0) {
      processed.push(currentBlock);
    }

    return processed.map((block, blockIndex) => {
      if (block.type === 'list') {
        return (
          <div key={`block-${blockIndex}`} className="space-y-4 my-4">
            {block.content.map((line, lineIndex) => {
              const numberMatch = line.match(/^(\d+)\.\s(.+)/);
              if (!numberMatch) return null;
              
              const number = parseInt(numberMatch[1]);
              const content = numberMatch[2];
              
              return (
                <div key={`${blockIndex}-${lineIndex}`} className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-chat-primary/10 text-chat-primary font-medium">
                      {number}
                    </span>
                  </div>
                  <div className="flex-1 pt-1">
                    {renderMessageWithLinks(content)}
                  </div>
                </div>
              );
            })}
          </div>
        );
      } else {
        return block.content.map((paragraph, paraIndex) => (
          <div 
            key={`${blockIndex}-${paraIndex}`}
            className="my-4 text-chat-foreground leading-relaxed"
          >
            {renderMessageWithLinks(paragraph)}
          </div>
        ));
      }
    });
  };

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
            className="text-chat-primary hover:text-chat-primary/80 underline font-medium"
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
    <div className={`flex items-start gap-3 sm:gap-4 px-2 sm:px-6 w-full ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full shrink-0 ${
          isUser ? "bg-chat-primary" : "bg-chat-secondary"
        }`}
      >
        {isUser ? (
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        ) : (
          <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        )}
      </div>
      <div className="flex flex-col gap-2 w-full max-w-[85%] sm:max-w-[80%]">
        <div
          className={`rounded-2xl px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-base break-words text-left ${
            isUser
              ? "bg-chat-primary text-white"
              : "bg-black/40 backdrop-blur-xl border border-white/10 text-chat-foreground"
          }`}
        >
          <div className="prose prose-invert max-w-none">
            {renderList(message)}
          </div>
          {!isUser && (
            <>
              {sources && sources.length > 0 && (
                <div className="mt-6 pt-4 border-t border-white/10">
                  <h4 className="font-medium mb-2">Sources:</h4>
                  <div className="space-y-2">
                    {sources.map((source, index) => (
                      <a
                        key={index}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-chat-primary hover:text-chat-primary/80 text-sm"
                      >
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-chat-primary/10 text-xs">
                          {index + 1}
                        </span>
                        {source.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {!isWelcomeMessage && onGetDetailedAnswer && (
                <div className="mt-6 pt-4 border-t border-white/10">
                  <Button 
                    variant="link" 
                    onClick={onGetDetailedAnswer}
                    className="p-0 h-auto text-chat-primary hover:text-chat-primary/80 text-left font-medium"
                  >
                    Get Detailed Answer
                  </Button>
                </div>
              )}
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleShare}
                      className="h-8 px-2 sm:px-3 text-gray-400 hover:text-white hover:bg-white/10"
                      title="Share"
                    >
                      <Share2 className="w-4 h-4" />
                      <span className="hidden sm:inline ml-2">Share</span>
                    </Button>
                    {onRewrite && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={onRewrite}
                        className="h-8 px-2 sm:px-3 text-gray-400 hover:text-white hover:bg-white/10"
                        title="Rewrite"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span className="hidden sm:inline ml-2">Rewrite</span>
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLike}
                      className={`h-8 px-2 sm:px-3 text-gray-400 hover:text-white hover:bg-white/10 ${liked === true ? 'text-green-500' : ''}`}
                      title="Like"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span className="hidden sm:inline ml-2">Like</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDislike}
                      className={`h-8 px-2 sm:px-3 text-gray-400 hover:text-white hover:bg-white/10 ${liked === false ? 'text-red-500' : ''}`}
                      title="Dislike"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      <span className="hidden sm:inline ml-2">Dislike</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className="h-8 px-2 sm:px-3 text-gray-400 hover:text-white hover:bg-white/10"
                      title="Copy"
                    >
                      <Copy className="w-4 h-4" />
                      <span className="hidden sm:inline ml-2">Copy</span>
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
```
