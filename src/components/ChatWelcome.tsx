import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

interface ChatWelcomeProps {
  onSendMessage: (message: string) => void;
}

export const ChatWelcome = ({ onSendMessage }: ChatWelcomeProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 max-w-[100vw] mx-auto">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-medium text-white mb-8 sm:mb-12 animate-fade-in px-4 text-center">
        What do you want to know?
      </h1>
      
      <div className="w-full max-w-3xl mx-auto px-4">
        <div className="relative glass-morphism rounded-xl p-2">
          <textarea
            placeholder="Ask anything..."
            className="w-full bg-transparent text-white placeholder:text-gray-400 resize-none p-4 focus:outline-none min-h-[60px] text-sm sm:text-base"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const message = e.currentTarget.value.trim();
                if (message) {
                  onSendMessage(message);
                  e.currentTarget.value = '';
                }
              }
            }}
          />
          
          <div className="flex items-center justify-end p-2 border-t border-white/10">
            <Button
              size="icon"
              className="bg-chat-primary hover:bg-chat-primary/90 h-8 w-8 sm:h-9 sm:w-9"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};