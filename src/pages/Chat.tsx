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
    checkSession();
  }, [navigate]);

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/onboarding");
      return;
    }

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
      loadChatHistory(parsedUserInfo.id);
    } catch (error) {
      console.error("Error parsing user info:", error);
      navigate("/onboarding");
    }
  };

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

      // Set initial welcome message with just the name
      const welcomeMessage = `Hey ${userInfo?.name || 'there'}! I am Tarj, your personal legal assistant. How can I help you?`;
      
      setMessages([
        {
          text: welcomeMessage,
          isUser: false
        },
        ...(messages || []).map(msg => ({
          text: msg.message,
          isUser: msg.is_user_message,
          sources: msg.sources as { title: string; url: string }[] | undefined,
        }))
      ]);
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
    // Verify session before sending message
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({
        title: "Error",
        description: "Your session has expired. Please log in again.",
        variant: "destructive",
      });
      navigate("/onboarding");
      return;
    }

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
    // Add user message to UI immediately
    setMessages(prev => [...prev, { text: message, isUser: true }]);

    try {
      // Get AI response
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message, 
          userProfile: userInfo,
          isFirstMessage: messages.length === 1 // Check if this is the first user message
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;

      // For the first user message, prepend the visa status to the AI response
      let aiResponse = answer;
      if (messages.length === 1) {
        aiResponse = `As you are on ${userInfo?.visa_status || 'unknown visa status'}, ${answer}`;
      }

      // Add AI response to UI
      setMessages(prev => [...prev, { text: aiResponse, isUser: false, sources }]);

      // Store both messages in database
      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert([
          {
            user_id: userInfo.id,
            message: message,
            is_user_message: true,
          },
          {
            user_id: userInfo.id,
            message: aiResponse,
            is_user_message: false,
            sources: sources,
          }
        ]);

      if (insertError) {
        console.error('Error storing messages:', insertError);
        throw insertError;
      }
    } catch (error) {
      console.error('Error in chat interaction:', error);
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
          {isLoading && (
            <div className="flex items-center space-x-2 text-chat-primary">
              <Bot className="w-6 h-6" />
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-chat-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-chat-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-chat-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
        </div>
        <div className="border-t border-gray-800 p-4">
          <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
};

export default Chat;