import { useState, useEffect } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { Bot, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Message {
  text: string;
  isUser: boolean;
  sources?: { title: string; url: string }[];
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const storedUserInfo = localStorage.getItem("userInfo");
    if (!storedUserInfo) {
      navigate("/onboarding");
      return;
    }
    
    try {
      const parsedUserInfo = JSON.parse(storedUserInfo);
      if (!parsedUserInfo || !parsedUserInfo.id) {
        console.error("Invalid user info:", parsedUserInfo);
        navigate("/onboarding");
        return;
      }

      setUserInfo(parsedUserInfo);
      setMessages([
        {
          text: `Hello ${parsedUserInfo.name}! I'm Tarj, your legal assistant. How can I help you with your immigration questions today?`,
          isUser: false,
        },
      ]);

      loadChatHistory(parsedUserInfo.id);
    } catch (error) {
      console.error("Error parsing user info:", error);
      navigate("/onboarding");
    }
  }, [navigate]);

  const loadChatHistory = async (userId: string) => {
    if (!userId) {
      console.error("No user ID provided to loadChatHistory");
      return;
    }

    try {
      const { data: messages, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (messages) {
        setMessages(messages.map(msg => ({
          text: msg.message,
          isUser: msg.is_user_message,
          sources: msg.sources as { title: string; url: string }[] | undefined,
        })));
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
      toast({
        title: "Error",
        description: "Failed to load chat history",
        variant: "destructive",
      });
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!userInfo || !userInfo.id) {
      toast({
        title: "Error",
        description: "User information is missing. Please try logging in again.",
        variant: "destructive",
      });
      navigate("/onboarding");
      return;
    }

    setIsLoading(true);
    setMessages(prev => [...prev, { text: message, isUser: true }]);

    // Add loading message
    setMessages(prev => [...prev, { 
      text: "Tarj is searching through legal documents and websites to provide you with accurate information...", 
      isUser: false 
    }]);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { message, userProfile: userInfo },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;

      // Remove loading message and add the actual response
      setMessages(prev => prev.slice(0, -1));
      setMessages(prev => [
        ...prev,
        { text: answer, isUser: false, sources },
      ]);

      // Store messages in database
      await supabase.from('chat_messages').insert([
        {
          user_id: userInfo.id,
          message: message,
          is_user_message: true,
        },
        {
          user_id: userInfo.id,
          message: answer,
          is_user_message: false,
          sources: sources,
        }
      ]);
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove loading message
      setMessages(prev => prev.slice(0, -1));
      toast({
        title: "Error",
        description: "Failed to get response from assistant",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
            <ChatMessage 
              key={index} 
              message={message.text} 
              isUser={message.isUser}
              sources={message.sources}
            />
          ))}
        </div>
        <div className="border-t border-gray-800 p-4">
          <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
};

export default Chat;