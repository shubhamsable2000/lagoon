import { useState } from 'react';
import { User, Bot, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CitationBadge } from './CitationBadge';

interface Message {
  id?: string;
  text: string;
  isUser: boolean;
  sources?: Array<{ title: string; url: string; favicon?: string }>;
  followUpQuestions?: string[];
}

interface PerplexityMessageProps {
  message: Message;
  isLast: boolean;
  onQuestionClick: (question: string) => void;
}

export const PerplexityMessage = ({ message, isLast, onQuestionClick }: PerplexityMessageProps) => {
  const [showAllSources, setShowAllSources] = useState(false);

  const renderTextWithCitations = (text: string) => {
    // Simple citation rendering - in real implementation you'd parse [1], [2] etc.
    return text.split('\n').map((paragraph, index) => (
      paragraph.trim() && (
        <p key={index} className="mb-3 last:mb-0 leading-relaxed">
          {paragraph}
        </p>
      )
    ));
  };

  if (message.isUser) {
    return (
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="bg-muted/50 rounded-2xl px-4 py-3 max-w-xl">
            <p className="text-foreground whitespace-pre-wrap break-words">
              {message.text}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3">
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-primary-foreground" />
      </div>
      
      <div className="flex-1 min-w-0 space-y-4">
        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Sources</p>
            <div className="flex flex-wrap gap-2">
              {message.sources.slice(0, showAllSources ? message.sources.length : 3).map((source, index) => (
                <CitationBadge key={index} source={source} index={index + 1} />
              ))}
              {message.sources.length > 3 && !showAllSources && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllSources(true)}
                  className="h-8 px-3 text-xs"
                >
                  +{message.sources.length - 3} more
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Message Content */}
        <div className="prose prose-sm max-w-none text-foreground">
          {renderTextWithCitations(message.text)}
        </div>

        {/* Follow-up Questions */}
        {isLast && message.followUpQuestions && message.followUpQuestions.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-sm font-medium text-muted-foreground">Follow-up</p>
            <div className="grid gap-2">
              {message.followUpQuestions.map((question, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  size="sm"
                  onClick={() => onQuestionClick(question)}
                  className="justify-start h-auto p-3 text-left hover:bg-muted/50 transition-colors whitespace-normal"
                >
                  <span className="text-sm">{question}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};