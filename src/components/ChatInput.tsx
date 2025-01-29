import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const ChatInput = ({ onSendMessage, disabled }: ChatInputProps) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message);
      setMessage("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-full">
      <Input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your message..."
        disabled={disabled}
        className="flex-1 bg-chat-secondary border-chat-primary text-white placeholder:text-gray-400 min-w-0 focus:ring-2 focus:ring-chat-primary focus:border-transparent shadow-lg"
        style={{
          caretColor: 'white'
        }}
      />
      <Button
        type="submit"
        disabled={disabled || !message.trim()}
        className="bg-chat-primary hover:bg-chat-accent shrink-0"
      >
        <Send className="w-4 h-4" />
      </Button>
    </form>
  );
};