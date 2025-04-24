import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isMobile = useIsMobile();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  return (
    <form 
      onSubmit={handleSubmit}
      className="fixed bottom-0 left-0 right-0 md:left-72 bg-gradient-to-t from-black to-transparent backdrop-blur-xl border-t border-white/10 z-20"
    >
      <div className="max-w-[900px] mx-auto px-4 py-4">
        <div className="relative flex items-center bg-white rounded-full shadow-lg">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask Donna how to apply for a green card..."
            disabled={disabled}
            rows={1}
            className="w-full bg-transparent text-sky-900 rounded-l-full px-6 py-3 pr-24 resize-none focus:outline-none min-h-[50px] max-h-32 overflow-hidden placeholder:text-gray-400"
            style={{ lineHeight: '1.5' }}
          />
          <Button
            type="submit"
            disabled={!message.trim() || disabled}
            className="absolute right-2 bg-black hover:bg-gray-800 text-white rounded-full px-6 py-2 h-[40px]"
          >
            Ask Donna
          </Button>
        </div>
      </div>
    </form>
  );
};
