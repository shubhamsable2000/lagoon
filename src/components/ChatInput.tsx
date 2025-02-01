import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SendHorizontal } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const isMobile = useIsMobile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
    }
  };

  const containerClasses = isMobile
    ? "fixed bottom-0 left-0 right-0 bg-chat-background/95 backdrop-blur-lg border-t border-chat-primary/20 shadow-lg py-3 px-4 z-50"
    : "w-full bg-gradient-to-t from-chat-background to-transparent pt-6 pb-2 px-4";

  const formClasses = isMobile
    ? "flex items-center gap-2 w-full max-w-[95%] mx-auto"
    : "flex items-center gap-2 w-full";

  return (
    <div className={containerClasses}>
      <form onSubmit={handleSubmit} className={formClasses}>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          disabled={disabled}
          className="flex-1 bg-[#1A1F2C] border border-chat-primary/50 rounded-lg px-4 py-3 text-white placeholder:text-gray-400 min-w-0 focus:ring-2 focus:ring-chat-primary focus:border-transparent shadow-lg leading-normal glass-morphism"
          style={{
            caretColor: 'white',
            backgroundColor: 'rgba(26, 31, 44, 0.95)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)'
          }}
        />
        <Button
          type="submit"
          disabled={!message.trim() || disabled}
          className="bg-chat-primary hover:bg-chat-primary/90"
        >
          <SendHorizontal className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
};