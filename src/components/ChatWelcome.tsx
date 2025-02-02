import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useState } from "react";

interface ChatWelcomeProps {
  onSendMessage: (message: string) => void;
}

export const ChatWelcome = ({ onSendMessage }: ChatWelcomeProps) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-white mb-8 sm:mb-12 animate-fade-in px-4 text-center">
        What do you want to know?
      </h1>
      
      <div className="w-full max-w-3xl mx-auto px-4">
        <form onSubmit={handleSubmit} className="relative glass-morphism rounded-xl p-2">
          <div className="flex items-center gap-2">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent text-white placeholder:text-gray-400 resize-none p-2 focus:outline-none min-h-[40px] text-sm sm:text-base"
              rows={1}
              onKeyDown={(e) => {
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
      </div>
    </div>
  );
};