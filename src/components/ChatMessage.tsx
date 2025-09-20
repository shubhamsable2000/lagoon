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
          1: "text-2xl font-bold mt-6 mb-4 text-sky-900",
          2: "text-xl font-bold mt-6 mb-3 text-sky-900 border-b border-gray-200 pb-2",
          3: "text-lg font-semibold mt-4 mb-2 text-sky-900",
          4: "text-base font-semibold mt-3 mb-2 text-sky-900",
          5: "text-sm font-semibold mt-3 mb-1 text-sky-900",
          6: "text-xs font-semibold mt-2 mb-1 text-sky-900"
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
        return <div key={`line-${lineIndex}`} className="flex ml-2 my-2 text-sky-900 font-normal">
            <span className="mr-2 text-gray-400">•</span>
            <div>
              {renderLineParts(parts, lineIndex)}
            </div>
          </div>;
      }

      if (line.includes('**')) {
        return <p key={`line-${lineIndex}`} className="my-3 text-sky-900 font-normal">
            {processTextWithBold(line, parts, lineIndex)}
          </p>;
      }

      if (line.trim() === '') {
        return <div key={`line-${lineIndex}`} className="h-3"></div>;
      }

      return <p key={`line-${lineIndex}`} className="my-3 text-sky-900 font-normal">
          {renderLineParts(parts, lineIndex)}
        </p>;
    });
  };

  const processTextWithBold = (line: string, parts: string[], lineIndex: number) => {
    const boldRegex = /\*\*(.*?)\*\*/g;
    const textParts = line.split(boldRegex);
    return textParts.map((part, index) => {
      if (index % 2 === 1) {
        return <strong key={`bold-${lineIndex}-${index}`} className="font-semibold text-sky-900">{part}</strong>;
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
        return <a key={`link-${lineIndex}-${partPrefix || ''}-${index}`} href={url} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 underline">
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
      <div className="w-full animate-fade-in">
        <div className="text-xl font-medium text-gray-900 px-4 md:px-0 leading-relaxed">
          {message}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full animate-fade-in">
      <div className={`bg-gray-50 border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 p-6 ${isWelcomeMessage ? 'mb-0' : 'mb-8'}`}>
        <div className="prose max-w-none text-gray-800 font-normal leading-relaxed">
          {renderMessageWithLinks(message)}
        </div>
        
        {followUpQuestions && followUpQuestions.length > 0 && onQuestionSelect && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h3 className="font-medium text-gray-900 mb-3">Follow-up Questions</h3>
            <div className="flex flex-col gap-2">
              {followUpQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="text-left justify-start h-auto py-2 px-3 border-gray-300 hover:bg-gray-100 text-gray-700 transition-colors duration-200"
                  onClick={() => onQuestionSelect(question)}
                >
                  <MessageCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span>{question}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
        
        {!isWelcomeMessage && (
          <div className="mt-8 pt-4 border-t border-gray-200">
            {onGetDetailedAnswer && (
              <div className="mb-4">
                <Button
                  variant="outline"
                  onClick={onGetDetailedAnswer}
                  className="text-gray-700 hover:text-gray-900 border-gray-300 hover:bg-gray-100"
                >
                  Get Detailed Answer
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="h-8 px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <Share2 className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Share</span>
                </Button>
                {onRewrite && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRewrite}
                    className="h-8 px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  >
                    <RefreshCw className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Rewrite</span>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8 px-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <Copy className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Copy</span>
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  className={`h-8 px-2 hover:bg-gray-100 ${
                    liked === true ? 'text-green-600' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <ThumbsUp className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Like</span>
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
                  <span className="hidden sm:inline">Dislike</span>
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {sources && sources.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h3 className="font-medium text-gray-900 mb-3">Sources</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 underline transition-colors duration-200"
                >
                  {source.title}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
