import { MessageCircle, Bot } from "lucide-react";

interface ChatMessageProps {
  message: string;
  isUser: boolean;
}

export const ChatMessage = ({ message, isUser }: ChatMessageProps) => {
  return (
    <div className={`flex items-start gap-2 sm:gap-3 px-2 sm:px-4 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full shrink-0 ${
          isUser ? "bg-chat-primary" : "bg-chat-secondary"
        }`}
      >
        {isUser ? (
          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        ) : (
          <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        )}
      </div>
      <div className="flex flex-col gap-1 sm:gap-2 max-w-[75%] sm:max-w-[80%]">
        <div
          className={`rounded-lg px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base break-words text-left ${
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