import { useState, useRef, useEffect } from "react";
import { SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");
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
    if (e.key === "Enter" && !e.shiftKey) {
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
      className="fixed bottom-0 left-0 right-0 md:left-72 bg-gradient-to-t from-chat-background via-chat-background/95 to-transparent pb-4 pt-6"
    >
      <div className="mx-auto max-w-5xl px-4">
        <div className="relative flex items-end rounded-lg bg-black/40 backdrop-blur-xl border border-white/10 p-2">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about immigration..."
            className="max-h-48 min-h-[2.5rem] w-full resize-none bg-transparent px-4 py-[0.4rem] text-base text-chat-foreground placeholder-white/60 focus:outline-none disabled:opacity-50"
            disabled={disabled}
            rows={1}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!message.trim() || disabled}
            className="h-8 w-8 shrink-0 rounded-md bg-chat-primary hover:bg-chat-primary/90 disabled:opacity-50"
          >
            <SendHorizontal className="h-5 w-5 text-white" />
          </Button>
        </div>
      </div>
    </form>
  );
};