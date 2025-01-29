import { useState, useEffect } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { Bot, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Json } from "@/integrations/supabase/types";

interface Message {
  text: string;
  isUser: boolean;
  sources?: Source[];
}

interface Source {
  title: string;
  url: string;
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

    try {
      console.log("Fetching profile for user:", session.user.id);
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileError) {
        console.error("Error fetching profile:", profileError);
        navigate("/onboarding");
        return;
      }

      if (!profile) {
        console.error("No profile found for user");
        navigate("/onboarding");
        return;
      }

      console.log("Retrieved profile:", profile);
      setUserInfo(profile);
      loadChatHistory(profile.id);
    } catch (error) {
      console.error("Error checking session:", error);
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

      const welcomeMessage = `Hey ${userInfo?.name || 'there'}! I am Tarj, your personal legal assistant. How can I help you?`;
      
      // Type guard function to validate source structure
      const isValidSource = (source: any): source is Source => {
        return typeof source === 'object' && 
               source !== null && 
               typeof source.title === 'string' && 
               typeof source.url === 'string';
      };

      // Helper function to safely convert Json to Source[]
      const convertToSources = (json: Json | null): Source[] | undefined => {
        if (!json || !Array.isArray(json)) return undefined;
        const validSources = json.filter(isValidSource);
        return validSources.length > 0 ? validSources : undefined;
      };

      setMessages([
        {
          text: welcomeMessage,
          isUser: false
        },
        ...(messages || []).map(msg => ({
          text: msg.message,
          isUser: msg.is_user_message,
          sources: convertToSources(msg.sources)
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

    if (!userInfo || !userInfo.id || !userInfo.visa_status) {
      console.error("Missing user info:", userInfo);
      toast({
        title: "Error",
        description: "User information is missing. Please try logging in again.",
        variant: "destructive",
      });
      navigate("/onboarding");
      return;
    }

    console.log("Sending message with user profile:", userInfo);
    setIsLoading(true);
    setMessages(prev => [...prev, { text: message, isUser: true }]);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message,
          userProfile: userInfo,
          isFirstMessage: messages.length === 1
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
      console.log("Received AI response:", answer);
      console.log("Received sources:", sources);

      // Validate sources before setting them
      const validatedSources = Array.isArray(sources) ? 
        sources.filter(isValidSource) : 
        undefined;

      setMessages(prev => [...prev, { 
        text: answer, 
        isUser: false, 
        sources: validatedSources
      }]);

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
            message: answer,
            is_user_message: false,
            sources: sources,
          }
        ]);

      if (insertError) throw insertError;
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