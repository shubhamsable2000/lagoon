
import { MessageCircle, Share2, RefreshCw, ThumbsUp, ThumbsDown, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase, getGuestId } from "@/integrations/supabase/client";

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

  const renderMessageWithLinks = (text: string) => {
    // Process markdown-style formatting
    let processedText = text;
    
    // Split by lines to process each paragraph/section
    const lines = processedText.split('\n');
    
    return lines.map((line, lineIndex) => {
      // Process the line for markdown links
      const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      const parts = line.split(markdownLinkRegex);
      
      // Check for headers (## and ###)
      if (line.trim().startsWith('##') && !line.trim().startsWith('###')) {
        return (
          <h2 key={`line-${lineIndex}`} className="text-xl font-bold mt-4 mb-2 text-white/90">
            {line.replace(/^##\s+/, '')}
          </h2>
        );
      }
      
      if (line.trim().startsWith('###')) {
        return (
          <h3 key={`line-${lineIndex}`} className="text-lg font-semibold mt-3 mb-2 text-white/90">
            {line.replace(/^###\s+/, '')}
          </h3>
        );
      }
      
      // Check for bullet points
      if (line.trim().startsWith('•') || line.trim().startsWith('*') || line.trim().startsWith('-')) {
        return (
          <div key={`line-${lineIndex}`} className="flex ml-2 my-1">
            <span className="mr-2 text-chat-primary">•</span>
            <div>
              {renderLineParts(parts, lineIndex)}
            </div>
          </div>
        );
      }
      
      // Check for bold text
      if (line.includes('**')) {
        return (
          <p key={`line-${lineIndex}`} className="my-2">
            {processTextWithBold(line, parts, lineIndex)}
          </p>
        );
      }
      
      // Handle empty lines as spacing
      if (line.trim() === '') {
        return <div key={`line-${lineIndex}`} className="h-2"></div>;
      }
      
      // Regular paragraph
      return (
        <p key={`line-${lineIndex}`} className="my-2">
          {renderLineParts(parts, lineIndex)}
        </p>
      );
    });
  };
  
  const processTextWithBold = (line: string, parts: string[], lineIndex: number) => {
    const boldRegex = /\*\*(.*?)\*\*/g;
    const textParts = line.split(boldRegex);
    
    return textParts.map((part, index) => {
      if (index % 2 === 1) { // This is content within **...**
        return <strong key={`bold-${lineIndex}-${index}`} className="font-semibold text-white">{part}</strong>;
      } else {
        // Check if this part contains markdown links
        const linkParts = part.split(/\[([^\]]+)\]\(([^)]+)\)/g);
        if (linkParts.length > 1) {
          return renderLineParts(linkParts, lineIndex, index);
        }
        return part;
      }
    });
  };
  
  const renderLineParts = (parts: string[], lineIndex: number, partPrefix?: number) => {
    return parts.map((part, index) => {
      if (index % 3 === 0) {
        // Check for bold text in text segments
        if (part.includes('**')) {
          return processTextWithBold(part, [], lineIndex);
        }
        return part;
      } else if (index % 3 === 1) {
        const url = parts[index + 1];
        return (
          <a
            key={`link-${lineIndex}-${partPrefix || ''}-${index}`}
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

  const handleLike = async () => {
    try {
      // Check if this is a guest user
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // For guest users
        const guestId = getGuestId();
        
        if (messageId) {
          // If we have a messageId, update the specific message
          // Note: We can't use rating for guest_chat_messages as it doesn't exist in the schema
          const { error } = await supabase
            .from('guest_chat_messages')
            .update({
              // Store feedback in message field with a prefix or suffix to identify it
              message: message + "\n\n[USER FEEDBACK: LIKED]"
            })
            .eq('id', messageId);
            
          if (error) throw error;
        }
        
        setLiked(true);
        toast({
          title: "Thanks for your feedback!",
          description: "We're glad this response was helpful.",
        });
        return;
      }
      
      // For authenticated users
      if (!messageId) return;
      
      const { error } = await supabase
        .from('chat_messages')
        .update({
          was_helpful: true,
          rating: 5
        })
        .eq('id', messageId);

      if (error) throw error;

      setLiked(true);
      toast({
        title: "Thanks for your feedback!",
        description: "We're glad this response was helpful.",
      });
    } catch (error) {
      console.error('Error updating feedback:', error);
      toast({
        title: "Error",
        description: "Failed to save feedback.",
        variant: "destructive",
      });
    }
  };

  const handleDislike = async () => {
    try {
      // Check if this is a guest user
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // For guest users
        const guestId = getGuestId();
        
        if (messageId) {
          // If we have a messageId, update the specific message
          // Note: We can't use rating for guest_chat_messages as it doesn't exist in the schema
          const { error } = await supabase
            .from('guest_chat_messages')
            .update({
              // Store feedback in message field with a prefix or suffix to identify it
              message: message + "\n\n[USER FEEDBACK: DISLIKED]"
            })
            .eq('id', messageId);
            
          if (error) throw error;
        }
        
        setLiked(false);
        toast({
          title: "Thanks for your feedback!",
          description: "We'll work on improving our responses.",
        });
        return;
      }
      
      // For authenticated users
      if (!messageId) return;
      
      const { error } = await supabase
        .from('chat_messages')
        .update({
          was_helpful: false,
          rating: 1
        })
        .eq('id', messageId);

      if (error) throw error;

      setLiked(false);
      toast({
        title: "Thanks for your feedback!",
        description: "We'll work on improving our responses.",
      });
    } catch (error) {
      console.error('Error updating feedback:', error);
      toast({
        title: "Error",
        description: "Failed to save feedback.",
        variant: "destructive",
      });
    }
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
          <span className="text-white font-bold text-sm sm:text-base">D</span>
        )}
      </div>
      <div className="flex flex-col gap-1 sm:gap-2 w-full max-w-[85%] sm:max-w-[80%]">
        <div
          className={`rounded-lg px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base break-words text-left ${
            isUser
              ? "bg-chat-primary text-white"
              : "bg-white backdrop-blur-xl border border-gray-200 text-black"
          }`}
        >
          <div className={`whitespace-pre-line leading-relaxed max-w-none ${
            isUser 
              ? "" 
              : "prose-headings:text-black prose-headings:font-bold prose-p:text-black prose-strong:text-black"
          }`}>
            {isUser ? message : renderMessageWithLinks(message)}
          </div>
          {!isUser && (
            <>
              {!isWelcomeMessage && onGetDetailedAnswer && (
                <div className="mt-4 border-t border-gray-200 pt-3">
                  <Button 
                    variant="link" 
                    onClick={onGetDetailedAnswer}
                    className="p-0 h-auto text-chat-primary hover:text-chat-primary/80 text-left"
                  >
                    Get Detailed Answer
                  </Button>
                </div>
              )}
              <div className="mt-4 border-t border-gray-200 pt-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleShare}
                      className="h-8 px-1.5 sm:px-2 text-gray-600 hover:text-black"
                      title="Share"
                    >
                      <Share2 className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">Share</span>
                    </Button>
                    {onRewrite && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={onRewrite}
                        className="h-8 px-1.5 sm:px-2 text-gray-600 hover:text-black"
                        title="Rewrite"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span className="hidden sm:inline ml-1">Rewrite</span>
                      </Button>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLike}
                      className={`h-8 px-1.5 sm:px-2 text-gray-600 hover:text-black ${liked === true ? 'text-green-600' : ''}`}
                      title="Like"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">Like</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDislike}
                      className={`h-8 px-1.5 sm:px-2 text-gray-600 hover:text-black ${liked === false ? 'text-red-600' : ''}`}
                      title="Dislike"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">Dislike</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCopy}
                      className="h-8 px-1.5 sm:px-2 text-gray-600 hover:text-black"
                      title="Copy"
                    >
                      <Copy className="w-4 h-4" />
                      <span className="hidden sm:inline ml-1">Copy</span>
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
