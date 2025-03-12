
import React, { useState, KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Mic } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  isSpeaking?: boolean;
  isListening?: boolean;
  onMicToggle?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  disabled = false,
  placeholder = "Type a message...",
  isSpeaking = false,
  isListening = false,
  onMicToggle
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
        placeholder={isListening ? "Listening..." : placeholder}
        disabled={disabled || isListening}
        className="bg-gray-800 border-gray-700 focus-visible:ring-blue-500 text-white placeholder:text-gray-400"
      />
      
      {onMicToggle && (
        <Button
          onClick={onMicToggle}
          size="icon"
          variant={isListening ? "default" : "ghost"}
          className={`h-10 w-10 p-0 ${isListening 
            ? "bg-blue-500 text-white hover:bg-blue-600" 
            : "text-blue-500 hover:text-blue-400 hover:bg-gray-800"} ${isListening && "animate-pulse"}`}
          aria-label={isListening ? "Stop listening" : "Start listening"}
        >
          <Mic size={18} />
        </Button>
      )}

      <Button
        onClick={handleSend}
        disabled={!inputValue.trim() || disabled || isListening}
        size="icon"
        variant="ghost"
        className="h-10 w-10 p-0 text-blue-500 hover:text-blue-400 hover:bg-gray-800 disabled:opacity-50"
        aria-label="Send message"
      >
        <Send size={18} />
      </Button>
    </div>
  );
};
