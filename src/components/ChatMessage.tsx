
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
          <h2 key={`line-${lineIndex}`} className="text-xl font-bold mt-6 mb-3 text-white border-b border-gray-700 pb-2">
            {line.replace(/^##\s+/, '')}
          </h2>
        );
      }
      
      if (line.trim().startsWith('###')) {
        return (
          <h3 key={`line-${lineIndex}`} className="text-lg font-semibold mt-4 mb-2 text-white">
            {line.replace(/^###\s+/, '')}
          </h3>
        );
      }
      
      // Check for bullet points
      if (line.trim().startsWith('•') || line.trim().startsWith('*') || line.trim().startsWith('-')) {
        return (
          <div key={`line-${lineIndex}`} className="flex ml-2 my-2 text-gray-200">
            <span className="mr-2 text-gray-400">•</span>
            <div>
              {renderLineParts(parts, lineIndex)}
            </div>
          </div>
        );
      }
      
      // Check for bold text
      if (line.includes('**')) {
        return (
          <p key={`line-${lineIndex}`} className="my-3 text-gray-200">
            {processTextWithBold(line, parts, lineIndex)}
          </p>
        );
      }
      
      // Handle empty lines as spacing
      if (line.trim() === '') {
        return <div key={`line-${lineIndex}`} className="h-3"></div>;
      }
      
      // Regular paragraph
      return (
        <p key={`line-${lineIndex}`} className="my-3 text-gray-200">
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
            className="text-blue-300 hover:text-blue-200 underline"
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

  // For user message (question at the top)
  if (isUser) {
    return (
      <div className="w-full">
        <div className="text-3xl font-bold text-[#1F2A40] mb-6 mt-4 px-4 md:px-0 leading-tight">
          {message}
        </div>
      </div>
    );
  }

  // For AI response (answer below)
  return (
    <div className="w-full">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-8">
        <div className="prose max-w-none text-[#1F2A40] leading-relaxed">
          {renderMessageWithLinks(message)}
        </div>
        
        {followUpQuestions && followUpQuestions.length > 0 && onQuestionSelect && (
          <div className="mt-6 pt-4 border-t border-gray-700">
            <h3 className="font-medium text-gray-300 mb-3">Follow-up Questions</h3>
            <div className="flex flex-col gap-2">
              {followUpQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="text-left justify-start h-auto py-2 px-3 border-gray-700 hover:bg-gray-800 text-gray-300"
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
          <div className="mt-8 pt-4 border-t border-gray-700">
            {onGetDetailedAnswer && (
              <div className="mb-4">
                <Button 
                  variant="outline"
                  onClick={onGetDetailedAnswer}
                  className="text-gray-300 hover:text-white border-gray-700 hover:bg-gray-800"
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
                  className="h-8 px-2 text-gray-400 hover:text-white hover:bg-gray-800"
                >
                  <Share2 className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Share</span>
                </Button>
                {onRewrite && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRewrite}
                    className="h-8 px-2 text-gray-400 hover:text-white hover:bg-gray-800"
                  >
                    <RefreshCw className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Rewrite</span>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopy}
                  className="h-8 px-2 text-gray-400 hover:text-white hover:bg-gray-800"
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
                  className={`h-8 px-2 hover:bg-gray-800 ${liked === true ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
                >
                  <ThumbsUp className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Like</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDislike}
                  className={`h-8 px-2 hover:bg-gray-800 ${liked === false ? 'text-red-500' : 'text-gray-400 hover:text-white'}`}
                >
                  <ThumbsDown className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Dislike</span>
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Sources section - this will contain the source links as shown in the reference image */}
        {sources && sources.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-700">
            <h3 className="font-medium text-gray-300 mb-3">Sources</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sources.map((source, index) => (
                <a 
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer" 
                  className="text-blue-400 hover:text-blue-300 underline"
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
