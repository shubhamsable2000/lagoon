import { useState } from "react";
import { UserForm } from "@/components/UserForm";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { useToast } from "@/components/ui/use-toast";

interface Message {
  text: string;
  isUser: boolean;
}

interface UserInfo {
  name: string;
  email: string;
  visaStatus: string;
  countryOfOrigin: string;
  occupation: string;
}

const Index = () => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleUserSubmit = (info: UserInfo) => {
    setUserInfo(info);
    setMessages([
      {
        text: `Hello ${info.name}! I'm your immigration legal assistant. How can I help you today?`,
        isUser: false,
      },
    ]);
  };

  const handleSendMessage = async (message: string) => {
    try {
      setIsLoading(true);
      setMessages((prev) => [...prev, { text: message, isUser: true }]);

      // Simulate AI response - Replace with actual API call
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            text: "I understand your question. Based on your visa status and country of origin, here's what you need to know...",
            isUser: false,
          },
        ]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get response. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  if (!userInfo) {
    return (
      <div className="min-h-screen bg-chat-background text-chat-foreground p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-8 text-chat-primary">
            Lagoon Immigration Assistant
          </h1>
          <p className="text-center mb-8 text-lg">
            Please provide your details to get started with personalized immigration
            assistance.
          </p>
          <UserForm onSubmit={handleUserSubmit} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-chat-background text-chat-foreground">
      <div className="max-w-4xl mx-auto p-6 flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((message, index) => (
            <ChatMessage
              key={index}
              message={message.text}
              isUser={message.isUser}
            />
          ))}
          {isLoading && (
            <div className="flex gap-2 items-center text-chat-primary">
              <div className="w-2 h-2 bg-chat-primary rounded-full animate-typing"></div>
              <div className="w-2 h-2 bg-chat-primary rounded-full animate-typing [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-chat-primary rounded-full animate-typing [animation-delay:0.4s]"></div>
            </div>
          )}
        </div>
        <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
      </div>
    </div>
  );
};

export default Index;