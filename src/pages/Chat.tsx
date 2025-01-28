import { useState, useEffect } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { Bot, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface Message {
  text: string;
  isUser: boolean;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUserInfo = localStorage.getItem("userInfo");
    if (!storedUserInfo) {
      navigate("/onboarding");
      return;
    }
    const parsedUserInfo = JSON.parse(storedUserInfo);
    setUserInfo(parsedUserInfo);
    setMessages([
      {
        text: `Hello ${parsedUserInfo.name}! I'm Tarj, your legal assistant. How can I help you with your immigration questions today?`,
        isUser: false,
      },
    ]);
  }, [navigate]);

  const handleSendMessage = async (message: string) => {
    setMessages((prev) => [...prev, { text: message, isUser: true }]);
    // Simulate AI response - Replace with actual API integration
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          text: "I understand your question. Let me help you with that based on your visa status and country of origin...",
          isUser: false,
        },
      ]);
    }, 1000);
  };

  return (
    <div className="flex h-screen bg-chat-background">
      {/* Sidebar */}
      <div className="w-64 border-r border-gray-800 p-4 hidden md:block">
        <div className="flex items-center space-x-2 mb-8">
          <Bot className="w-8 h-8 text-chat-primary" />
          <span className="text-xl font-bold text-chat-primary">Lagoon Legal</span>
        </div>
        <Button
          onClick={() => {
            setMessages([]);
            localStorage.removeItem("userInfo");
            navigate("/");
          }}
          variant="outline"
          className="w-full justify-start text-gray-400 hover:text-white"
        >
          <Search className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <ChatMessage key={index} message={message.text} isUser={message.isUser} />
          ))}
        </div>
        <div className="border-t border-gray-800 p-4">
          <ChatInput onSendMessage={handleSendMessage} />
        </div>
      </div>
    </div>
  );
};

export default Chat;