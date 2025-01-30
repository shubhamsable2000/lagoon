import { useState, useEffect } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { Bot, Search, Globe, BookOpen, Database, MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AppHeader } from "@/components/AppHeader";
import { SuggestedQuestions } from "@/components/SuggestedQuestions";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface Message {
  text: string;
  isUser: boolean;
}

interface Conversation {
  id: string;
  title: string;
  lastMessage: string;
  created_at: string;
}

const loadingMessages = [
  "Tarj is scanning through legal documents... 📚",
  "Tarj is analyzing immigration policies... 🔍",
  "Tarj is cross-referencing visa requirements... 🌐",
  "Tarj is processing your query with care... ⚡",
  "Almost there, Tarj is finding the best answer for you... ✨"
];

const LEGAL_DISCLAIMER = "\n\n**** This is not legal advice ****";

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const loadConversations = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('conversation_id, conversation_title, message, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const conversationMap = new Map<string, Conversation>();
      data?.forEach(msg => {
        if (msg.conversation_id && !conversationMap.has(msg.conversation_id)) {
          conversationMap.set(msg.conversation_id, {
            id: msg.conversation_id,
            title: msg.conversation_title || 'New Conversation',
            lastMessage: msg.message,
            created_at: msg.created_at
          });
        }
      });

      setConversations(Array.from(conversationMap.values()));
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const handleNewChat = async () => {
    setIsHistoryOpen(true);
    const newConversationId = crypto.randomUUID();
    setCurrentConversationId(newConversationId);
    
    const welcomeMessage = `Hey ${userInfo?.name || 'there'}! 👋 I am Tarj, your personal legal assistant. I'm here to help you navigate through immigration and visa matters. How can I assist you today?${LEGAL_DISCLAIMER}`;
    setMessages([{
      text: welcomeMessage,
      isUser: false
    }]);
    setShowSuggestions(true);
  };

  const switchConversation = async (conversationId: string) => {
    setCurrentConversationId(conversationId);
    setIsHistoryOpen(false);
    try {
      const { data: chatMessages, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (chatMessages) {
        setMessages(chatMessages.map(msg => ({
          text: msg.message,
          isUser: msg.is_user_message
        })));
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Logged out successfully",
      });
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred during logout",
        variant: "destructive",
      });
    }
  };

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
      
      const welcomeMessage = `Hey ${profile.name || 'there'}! 👋 I am Tarj, your personal legal assistant. I'm here to help you navigate through immigration and visa matters. How can I assist you today?${LEGAL_DISCLAIMER}`;
      setMessages([{
        text: welcomeMessage,
        isUser: false
      }]);
      
      // Check if this is the user's first chat
      const { data: chatHistory } = await supabase
        .from('chat_messages')
        .select('id')
        .eq('user_id', profile.id)
        .limit(1);

      setShowSuggestions(!chatHistory || chatHistory.length === 0);
      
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
      // Load conversations first
      await loadConversations(userId);

      // If there's no current conversation, load the most recent one
      if (!currentConversationId && conversations.length > 0) {
        await switchConversation(conversations[0].id);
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

    // Create a new conversation if none exists
    if (!currentConversationId) {
      const newId = crypto.randomUUID();
      setCurrentConversationId(newId);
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

      const { answer } = response.data;
      console.log("Received AI response:", answer);

      // Append the legal disclaimer to the AI response
      const responseWithDisclaimer = `${answer}${LEGAL_DISCLAIMER}`;

      setMessages(prev => [...prev, { 
        text: responseWithDisclaimer, 
        isUser: false
      }]);

      // Save messages with conversation ID
      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert([
          {
            user_id: userInfo.id,
            message: message,
            is_user_message: true,
            conversation_id: currentConversationId,
            conversation_title: message.substring(0, 50) // Use first message as title
          },
          {
            user_id: userInfo.id,
            message: responseWithDisclaimer,
            is_user_message: false,
            conversation_id: currentConversationId,
            conversation_title: message.substring(0, 50) // Use same title for response
          }
        ]);

      if (insertError) throw insertError;

      // Reload conversations to update the list
      await loadConversations(userInfo.id);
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

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question);
    setShowSuggestions(false);
  };

  return (
    <div className="flex h-screen bg-gradient-to-b from-chat-background to-chat-secondary">
      <AppHeader />
      
      {/* Chat History Sheet */}
      <Sheet open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <SheetTrigger asChild>
          <Button
            onClick={handleNewChat}
            variant="outline"
            className="fixed top-20 left-4 z-50 bg-background/80 backdrop-blur-sm"
          >
            <Search className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[300px] p-0 bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col h-full p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Chat History</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsHistoryOpen(false)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {conversations.map((conv) => (
                <Button
                  key={conv.id}
                  onClick={() => switchConversation(conv.id)}
                  variant="ghost"
                  className="w-full justify-start text-sm hover:bg-accent"
                >
                  <MessageCircle className="w-4 h-4 mr-2 shrink-0" />
                  <div className="truncate text-left">
                    <span className="block truncate">{conv.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {new Date(conv.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col mt-16 relative">
        <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-32">
          {showSuggestions && (
            <SuggestedQuestions
              onQuestionSelect={handleSuggestedQuestion}
              onDismiss={() => setShowSuggestions(false)}
            />
          )}
          {messages.map((message, index) => (
            <ChatMessage 
              key={index} 
              message={message.text} 
              isUser={message.isUser}
            />
          ))}
          {isLoading && (
            <div className="flex items-start space-x-3 text-chat-primary animate-fade-in">
              <Bot className="w-6 h-6 mt-1" />
              <div className="bg-chat-secondary/80 backdrop-blur-sm rounded-lg p-4 max-w-[80%] shadow-lg border border-gray-800/50">
                <div className="flex items-center space-x-2 mb-2">
                  {loadingMessageIndex === 0 && <BookOpen className="w-4 h-4 animate-pulse" />}
                  {loadingMessageIndex === 1 && <Search className="w-4 h-4 animate-pulse" />}
                  {loadingMessageIndex === 2 && <Globe className="w-4 h-4 animate-pulse" />}
                  {loadingMessageIndex === 3 && <Database className="w-4 h-4 animate-pulse" />}
                  {loadingMessageIndex === 4 && <Bot className="w-4 h-4 animate-pulse" />}
                  <span className="text-chat-foreground">
                    {loadingMessages[loadingMessageIndex]}
                  </span>
                </div>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-chat-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-chat-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-chat-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
        </div>
      </div>
    </div>
  );
};

export default Chat;