
import { Button } from "@/components/ui/button";
import { Send, Scale } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ChatWelcomeProps {
  onSendMessage: (message: string) => void;
}

export const ChatWelcome = ({
  onSendMessage
}: ChatWelcomeProps) => {
  const [message, setMessage] = useState("");
  const [placeholderMessage, setPlaceholderMessage] = useState("Ask Donna about visa extensions...");
  const [isTyping, setIsTyping] = useState(true);
  const messages = ["Ask Donna about visa extensions...", "Ask Donna about work permits...", "Ask Donna about immigration updates..."];

  useEffect(() => {
    let currentIndex = 0;
    const startNewTyping = () => {
      setIsTyping(true);
      setPlaceholderMessage(messages[currentIndex]);
      currentIndex = (currentIndex + 1) % messages.length;

      setTimeout(() => {
        setIsTyping(false);
      }, 3000);
    };
    const interval = setInterval(() => {
      startNewTyping();
    }, 4000);

    startNewTyping();

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  const exampleQuestions = [
    "Am I eligible for a green card?",
    "What are the requirements for an O-1 visa?",
    "How can I transition from H1B to green card?",
    "What visa do I need to start a business in the US?"
  ];

  const handleQuestionClick = (question: string) => {
    onSendMessage(question);
  };

  return <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto">
      <div className="text-center mb-8 sm:mb-12 animate-fade-in pt-8 sm:pt-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-medium text-white mb-4 sm:mb-6 px-4 font-caslon">
          <span className="inline text-4xl font-semibold sm:font-semibold">I'M DONNA!</span>
        </h1>
        <p className="text-white/70 sm:text-sm px-4 md:text-lg text-lg">
          Ask me anything about immigration, visas, or legal requirements
        </p>
      </div>

      <div className="w-full max-w-3xl mx-auto px-4">
        <div className="flex items-center justify-center space-x-2 text-white/80 mb-6">
          <Scale className="w-4 h-4 animate-pulse text-chat-primary" />
          <span className="text-sm">
            Talk with top lawyers{" "}
            <span className="inline-flex bg-chat-primary/20 text-chat-primary px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap">
              Coming Soon
            </span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="relative w-full max-w-3xl mx-auto rounded-lg bg-[#1A1F2C] p-3 mb-6">
          <div className="flex items-center gap-2">
            <textarea 
              value={message} 
              onChange={e => setMessage(e.target.value)} 
              placeholder={placeholderMessage} 
              className={`flex-1 bg-transparent text-white placeholder:text-gray-400 resize-none p-2 focus:outline-none min-h-[40px] text-sm sm:text-base ${isTyping ? 'animate-typing' : ''}`} 
              rows={1} 
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (message.trim()) {
                    onSendMessage(message.trim());
                    setMessage('');
                  }
                }
              }} 
            />
            <Button 
              type="submit" 
              size="icon" 
              className="bg-chat-primary hover:bg-chat-primary/90 h-8 w-8 sm:h-9 sm:w-9 self-end mb-1 mr-1" 
              disabled={!message.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>

        <div className="relative w-full overflow-hidden h-8 mb-8">
          <div className="absolute whitespace-nowrap animate-marquee">
            {exampleQuestions.map((question, index) => (
              <button
                key={`first-${index}`}
                onClick={() => handleQuestionClick(question)}
                className="inline-block mx-4 text-white hover:text-chat-primary transition-colors cursor-pointer"
              >
                {question}
              </button>
            ))}
          </div>
          <div className="absolute whitespace-nowrap animate-marquee2" style={{
            left: '100%'
          }}>
            {exampleQuestions.map((question, index) => (
              <button
                key={`second-${index}`}
                onClick={() => handleQuestionClick(question)}
                className="inline-block mx-4 text-white hover:text-chat-primary transition-colors cursor-pointer"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>;
};
