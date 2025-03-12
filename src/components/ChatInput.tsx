
import React, { useState, KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  disabled = false,
  placeholder = "Type a message..." 
}) => {
  const [inputValue, setInputValue] = useState("");

  const handleSend = () => {
    const trimmedMessage = inputValue.trim();
    if (trimmedMessage && !disabled) {
      onSendMessage(trimmedMessage);
      setInputValue("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="bg-gray-800 border-gray-700 focus-visible:ring-blue-500 text-white placeholder:text-gray-400"
      />
      <Button
        onClick={handleSend}
        disabled={!inputValue.trim() || disabled}
        size="icon"
        variant="ghost"
        className="h-10 w-10 p-0 text-blue-500 hover:text-blue-400 hover:bg-gray-800 disabled:opacity-50"
      >
        <Send size={18} />
      </Button>
    </div>
  );
};
