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
  sources?: {
    title: string;
    url: string;
  }[];
  onRewrite?: () => void;
  followUpQuestions?: string[];
  onQuestionSelect?: (question: string) => void;
}

export const ChatMessage = ({
  message,
  isUser,
  onGetDetailedAnswer,
  messageId,
  isWelcomeMessage,
  sources,
  onRewrite,
  followUpQuestions,
  onQuestionSelect
}: ChatMessageProps) => {
  const [liked, setLiked] = useState<boolean | null>(null);
  const { toast } = useToast();

  const renderMessageWithLinks = (text: string) => {
    let processedText = text;

    const lines = processedText.split('\n');
    return lines.map((line, lineIndex) => {
      const markdownLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      const parts = line.split(markdownLinkRegex);

      if (line.trim().match(/^#{1,6}\s+(.+)$/)) {
        const headingLevel = (line.trim().match(/^(#{1,6})\s+/) || ['', ''])[1].length;
        const headingText = line.trim().replace(/^#{1,6}\s+/, '');
        
        const headingClasses = {
          1: "text-xl md:text-2xl font-bold mt-4 mb-3 text-gray-900",
          2: "text-lg md:text-xl font-bold mt-3 mb-2 text-gray-900",
          3: "text-base md:text-lg font-semibold mt-3 mb-2 text-gray-900",
          4: "text-sm md:text-base font-semibold mt-2 mb-1 text-gray-900",
          5: "text-sm font-semibold mt-2 mb-1 text-gray-900",
          6: "text-xs font-semibold mt-1 mb-1 text-gray-900"
        };
        
        const Tag = `h${headingLevel}` as keyof JSX.IntrinsicElements;
        
        return (
          <Tag 
            key={`line-${lineIndex}`} 
            className={headingClasses[headingLevel as keyof typeof headingClasses]}
          >
            {headingText}
          </Tag>
        );
      }

      if (line.trim().startsWith('•') || line.trim().startsWith('*') || line.trim().startsWith('-')) {
        const bulletContent = line.trim().replace(/^[•*-]\s*/, '');
        return <div key={`line-${lineIndex}`} className="flex my-1 text-gray-700 w-full">
            <span className="mr-2 text-gray-400 mt-0.5 text-sm flex-shrink-0">•</span>
            <div className="flex-1 leading-relaxed text-sm md:text-base break-words overflow-wrap-anywhere min-w-0">
              {renderLineParts(bulletContent.split(/\[([^\]]+)\]\(([^)]+)\)/g), lineIndex)}
            </div>
          </div>;
      }

      if (line.includes('**')) {
        return <p key={`line-${lineIndex}`} className="mb-3 text-gray-700 leading-relaxed text-sm md:text-base break-words overflow-wrap-anywhere">
            {processTextWithBold(line, parts, lineIndex)}
          </p>;
      }

      if (line.trim() === '') {
        return <div key={`line-${lineIndex}`} className="h-3"></div>;
      }

      return <p key={`line-${lineIndex}`} className="mb-3 text-gray-700 leading-relaxed text-sm md:text-base break-words overflow-wrap-anywhere">
          {renderLineParts(parts, lineIndex)}
        </p>;
    });
  };

  const processTextWithBold = (line: string, parts: string[], lineIndex: number) => {
    const boldRegex = /\*\*(.*?)\*\*/g;
    const textParts = line.split(boldRegex);
    return textParts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={`bold-${lineIndex}-${index}`} className="font-semibold text-gray-900">{part}</strong>;
      } else {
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
        if (part.includes('**')) {
          return processTextWithBold(part, [], lineIndex);
        }
        return part;
      } else if (index % 3 === 1) {
        const url = parts[index + 1];
        return <a key={`link-${lineIndex}-${partPrefix || ''}-${index}`} href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline break-words overflow-wrap-anywhere">
            {part}
          </a>;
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
        description: "Share this link with others to show them this response."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy share link.",
        variant: "destructive"
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast({
        title: "Copied!",
        description: "Response copied to clipboard."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy response.",
        variant: "destructive"
      });
    }
  };

  const handleLike = async () => {
    try {
      const {
        data: {
          session
        }
      } = await supabase.auth.getSession();
      if (!session) {
        const guestId = getGuestId();
        if (messageId) {
          const {
            error
          } = await supabase.from('guest_chat_messages').update({
            message: message + "\n\n[USER FEEDBACK: LIKED]"
          }).eq('id', messageId);
          if (error) throw error;
        }
        setLiked(true);
        toast({
          title: "Thanks for your feedback!",
          description: "We're glad this response was helpful."
        });
        return;
      }

      if (!messageId) return;
      const {
        error
      } = await supabase.from('chat_messages').update({
        was_helpful: true,
        rating: 5
      }).eq('id', messageId);
      if (error) throw error;
      setLiked(true);
      toast({
        title: "Thanks for your feedback!",
        description: "We're glad this response was helpful."
      });
    } catch (error) {
      console.error('Error updating feedback:', error);
      toast({
        title: "Error",
        description: "Failed to save feedback.",
        variant: "destructive"
      });
    }
  };

  const handleDislike = async () => {
    try {
      const {
        data: {
          session
        }
      } = await supabase.auth.getSession();
      if (!session) {
        const guestId = getGuestId();
        if (messageId) {
          const {
            error
          } = await supabase.from('guest_chat_messages').update({
            message: message + "\n\n[USER FEEDBACK: DISLIKED]"
          }).eq('id', messageId);
          if (error) throw error;
        }
        setLiked(false);
        toast({
          title: "Thanks for your feedback!",
          description: "We'll work on improving our responses."
        });
        return;
      }

      if (!messageId) return;
      const {
        error
      } = await supabase.from('chat_messages').update({
        was_helpful: false,
        rating: 1
      }).eq('id', messageId);
      if (error) throw error;
      setLiked(false);
      toast({
        title: "Thanks for your feedback!",
        description: "We'll work on improving our responses."
      });
    } catch (error) {
      console.error('Error updating feedback:', error);
      toast({
        title: "Error",
        description: "Failed to save feedback.",
        variant: "destructive"
      });
    }
  };

  if (isUser) {
    return (
      <div className="w-full animate-fade-in break-words">
        <div className="text-lg md:text-2xl font-normal text-gray-900 leading-relaxed mb-3 break-words">
          {message}
        </div>
        <div className="border-b border-gray-200 my-3"></div>
      </div>
    );
  }

  return (
    <div className="w-full animate-fade-in break-words min-w-0">
      <div className="prose max-w-none leading-relaxed mb-4 text-gray-700 break-words overflow-wrap-anywhere">
        {renderMessageWithLinks(message)}
      </div>
      
      {/* Follow-up Questions */}
      {followUpQuestions && followUpQuestions.length > 0 && onQuestionSelect && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          <h3 className="font-medium text-gray-900 mb-2 text-sm">Follow-up Questions</h3>
          <div className="flex flex-col gap-2">
            {followUpQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                className="text-left justify-start h-auto py-2 px-3 border-gray-300 hover:bg-gray-100 text-gray-700 transition-colors duration-200 text-sm"
                onClick={() => onQuestionSelect(question)}
              >
                <MessageCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>{question}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
      
      {/* Sources */}
      {sources && sources.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          <h3 className="font-medium text-gray-900 mb-2 text-sm">Sources</h3>
          <div className="space-y-2">
            {sources.map((source, index) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors duration-200"
              >
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-gray-300 rounded-full flex-shrink-0 mt-1"></div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-gray-900 mb-1 truncate">
                      {new URL(source.url).hostname}
                    </div>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 underline text-xs font-medium block mb-1"
                    >
                      {source.title}
                    </a>
                    <div className="text-xs text-gray-500 truncate">
                      {source.url}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Action Buttons */}
      {!isWelcomeMessage && (
        <div className="mt-4 pt-3 border-t border-gray-200">
          {onGetDetailedAnswer && (
            <div className="mb-3">
              <Button
                variant="outline"
                size="sm"
                onClick={onGetDetailedAnswer}
                className="text-gray-700 hover:text-gray-900 border-gray-300 hover:bg-gray-100"
              >
                Get Detailed Answer
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="h-8 px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Share2 className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline text-xs">Share</span>
              </Button>
              {onRewrite && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRewrite}
                  className="h-8 px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline text-xs">Rewrite</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-8 px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Copy className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline text-xs">Copy</span>
              </Button>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLike}
                className={`h-8 px-2 hover:bg-gray-100 ${
                  liked === true ? 'text-green-600' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <ThumbsUp className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline text-xs">Like</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDislike}
                className={`h-8 px-2 hover:bg-gray-100 ${
                  liked === false ? 'text-red-600' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <ThumbsDown className="w-4 h-4 mr-1" />
                <span className="hidden sm:inline text-xs">Dislike</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
