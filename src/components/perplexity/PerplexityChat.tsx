import { useState, useRef, useEffect } from 'react';
import { PerplexityMessage } from './PerplexityMessage';
import { PerplexityInput } from './PerplexityInput';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface Message {
  id?: string;
  text: string;
  isUser: boolean;
  sources?: Array<{ title: string; url: string; favicon?: string }>;
  followUpQuestions?: string[];
}

interface PerplexityChatProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  showWelcome: boolean;
  onNewChat: () => void;
  isAuthenticated: boolean;
}

export const PerplexityChat = ({
  messages,
  onSendMessage,
  isLoading,
  showWelcome,
  onNewChat,
  isAuthenticated
}: PerplexityChatProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputMessage, setInputMessage] = useState('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      onSendMessage(inputMessage.trim());
      setInputMessage('');
    }
  };

  if (showWelcome) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4 bg-background">
        <div className="max-w-2xl w-full text-center space-y-6">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Where knowledge begins
          </h1>
          <p className="text-lg text-muted-foreground">
            Ask me anything about immigration law, visa applications, or legal procedures.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            {[
              "What are the visa options for skilled workers?",
              "How long does the green card process take?",
              "What documents do I need for citizenship?",
              "Can I work while my application is pending?"
            ].map((question, index) => (
              <Button
                key={index}
                variant="outline"
                className="p-4 h-auto text-left justify-start hover:bg-muted/50 transition-colors"
                onClick={() => onSendMessage(question)}
              >
                {question}
              </Button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 space-y-6">
          {messages.map((message, index) => (
            <PerplexityMessage
              key={message.id || index}
              message={message}
              isLast={index === messages.length - 1}
              onQuestionClick={onSendMessage}
            />
          ))}
          
          {isLoading && (
            <div className="flex items-center space-x-3 p-4">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <div className="w-2 h-2 bg-background rounded-full animate-pulse"></div>
              </div>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-background/80 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto p-4">
          <div className="flex items-end space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={onNewChat}
              className="mb-2 flex-shrink-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <PerplexityInput
              value={inputMessage}
              onChange={setInputMessage}
              onSend={handleSendMessage}
              disabled={isLoading}
              placeholder="Ask anything..."
            />
          </div>
        </div>
      </div>
    </div>
  );
};