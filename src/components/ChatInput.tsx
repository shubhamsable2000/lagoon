import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Send, Paperclip, Focus } from "lucide-react";
import { Switch } from "@/components/ui/switch";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
  const [focusMode, setFocusMode] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
      className="fixed bottom-0 right-0 w-full md:w-[calc(100%-288px)] bg-chat-background/80 backdrop-blur-lg border-t border-gray-800"
    >
      <div className="max-w-[900px] mx-auto px-4 py-4">
        <div className="relative flex flex-col gap-2">
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-2">
              <Focus className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-400">Focus</span>
            </div>
            <div className="flex items-center gap-4">
              <Switch
                checked={focusMode}
                onCheckedChange={setFocusMode}
                className="data-[state=checked]:bg-chat-primary"
              />
              <span className="text-sm text-gray-400">Pro</span>
            </div>
          </div>
          
          <div className="relative flex items-center">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="absolute left-2 p-1 h-8 w-8 text-gray-400 hover:text-white"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              disabled={disabled}
              rows={1}
              className="w-full bg-chat-secondary text-chat-foreground rounded-lg pl-12 pr-12 py-2 resize-none focus:outline-none focus:ring-1 focus:ring-chat-primary min-h-[40px] max-h-32 overflow-hidden"
              style={{ lineHeight: '1.5' }}
            />
            
            <Button
              type="submit"
              size="icon"
              disabled={!message.trim() || disabled}
              className="absolute right-2 p-1 h-8 w-8"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};