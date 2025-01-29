import { MessageCircle, Bot } from "lucide-react";

interface ChatMessageProps {
  message: string;
  isUser: boolean;
}

export const ChatMessage = ({ message, isUser }: ChatMessageProps) => {
  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex items-center justify-center w-8 h-8 rounded-full ${
          isUser ? "bg-chat-primary" : "bg-chat-secondary"
        }`}
      >
        {isUser ? (
          <MessageCircle className="w-5 h-5 text-white" />
        ) : (
          <Bot className="w-5 h-5 text-white" />
        )}
      </div>
      <div className="flex flex-col gap-2 max-w-[80%]">
        <div
          className={`rounded-lg px-4 py-2 ${
            isUser
              ? "bg-chat-primary text-white"
              : "bg-chat-secondary text-chat-foreground"
          }`}
        >
          {message}
        </div>
      </div>
    </div>
  );
};