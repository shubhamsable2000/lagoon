import { useState, useEffect, useRef } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { Bot, Plus, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AppHeader } from "@/components/AppHeader";
import { SuggestedQuestions } from "@/components/SuggestedQuestions";
import { RelatedQuestions } from "@/components/RelatedQuestions";
import { ChatSidebar } from "@/components/ChatSidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarProvider } from "@/components/ui/sidebar";

interface Message {
  text: string;
  isUser: boolean;
  id?: string;
  sources?: { title: string; url: string }[];
  conversationId?: string;
  conversationTitle?: string;
}

const loadingMessages = [
  "Tasha is scanning through legal documents... 📚",
  "Tasha is analyzing immigration policies... 🔍",
  "Tasha is cross-referencing visa requirements... 🌐",
  "Tasha is processing your query with care... ⚡",
  "Almost there, Tasha is finding the best answer for you... ✨"
];

const LEGAL_DISCLAIMER = "\n\n**** This is not legal advice ****";

const MobileNav = ({ onNewChat, onChatSelect }: { 
  onNewChat: () => void;
  onChatSelect: (id: string) => void;
}) => {
  return (
    <>
      <div className="fixed top-4 left-4 z-50 md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="bg-chat-background/80 backdrop-blur-sm hover:bg-chat-accent/20"
            >
              <Menu className="h-5 w-5 text-chat-foreground" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-0 bg-chat-background border-r border-gray-800">
            <ChatSidebar 
              onNewChat={onNewChat} 
              onChatSelect={onChatSelect}
            />
          </SheetContent>
        </Sheet>
      </div>

      <Button
        onClick={onNewChat}
        className="md:hidden fixed right-4 bottom-24 z-50 rounded-full size-12 bg-chat-primary hover:bg-chat-primary/90 shadow-lg"
        size="icon"
      >
        <Plus className="h-5 w-5" />
      </Button>
    </>
  );
};

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [lastUserQuestion, setLastUserQuestion] = useState<string>("");
  const [showRelatedQuestions, setShowRelatedQuestions] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkSession();
  }, []);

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
      
      const welcomeMessage = `Hey ${profile.name || 'there'}! 👋 I am Tasha, your personal legal assistant. I'm here to help you navigate through immigration and visa matters. How can I assist you today?${LEGAL_DISCLAIMER}`;
      setMessages([{
        text: welcomeMessage,
        isUser: false
      }]);
      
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

  const loadChatHistory = async (param?: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      console.error("No session found");
      return;
    }

    try {
      let query = supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: true });

      if (param && param.includes('-')) {
        query = query.eq('conversation_id', param);
      }

      const { data: chatMessages, error } = await query;

      if (error) throw error;

      if (chatMessages && chatMessages.length > 0) {
        const formattedMessages = chatMessages.map(msg => {
          const sources = msg.sources as { title: string; url: string }[] | null;
          return {
            text: msg.message,
            isUser: msg.is_user_message,
            id: msg.id,
            sources: sources || undefined,
            conversationId: msg.conversation_id,
            conversationTitle: msg.conversation_title
          };
        });

        setMessages(formattedMessages);
        setCurrentConversationId(formattedMessages[0].conversationId);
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

  const startNewChat = () => {
    if (userInfo) {
      const newConversationId = crypto.randomUUID();
      setCurrentConversationId(newConversationId);
      const welcomeMessage = `Hey ${userInfo.name || 'there'}! 👋 I am Tasha, your personal legal assistant. I'm here to help you navigate through immigration and visa matters. How can I assist you today?${LEGAL_DISCLAIMER}`;
      setMessages([{
        text: welcomeMessage,
        isUser: false,
        id: crypto.randomUUID(),
        conversationId: newConversationId,
        conversationTitle: 'New Chat'
      }]);
      setShowSuggestions(true);
    }
  };

  const handleChatSelect = async (conversationId: string) => {
    await loadChatHistory(conversationId);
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

    setLastUserQuestion(message);
    setShowRelatedQuestions(true);
    setIsLoading(true);

    const isFirstMessage = messages.length === 1;
    let conversationTitle = messages[0]?.conversationTitle;
    
    if (isFirstMessage) {
      conversationTitle = message.length > 50 
        ? message.substring(0, 47) + '...'
        : message;
    }

    const newMessage = { 
      text: message, 
      isUser: true,
      conversationId: currentConversationId || crypto.randomUUID(),
      conversationTitle
    };

    setMessages(prev => [...prev, newMessage]);
    setCurrentConversationId(newMessage.conversationId);

    try {
      const { error: userMessageError } = await supabase
        .from('chat_messages')
        .insert({
          user_id: session.user.id,
          message: message,
          is_user_message: true,
          conversation_id: newMessage.conversationId,
          conversation_title: conversationTitle
        });

      if (userMessageError) throw userMessageError;

      const response = await supabase.functions.invoke('chat', {
        body: { 
          message,
          userProfile: userInfo,
          isFirstMessage,
          isDetailedResponse: false,
          conversationId: newMessage.conversationId
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
      console.log("Received AI response:", answer);

      const formattedResponse = answer
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n\n');

      const sourcesSection = sources && sources.length > 0 
        ? "\n\nReferences:\n" + sources.map((source: { title: string, url: string }) => 
            `• [${source.title}](${source.url})`
          ).join('\n')
        : '';

      const responseWithDisclaimer = `${formattedResponse}${sourcesSection}${LEGAL_DISCLAIMER}`;

      const { error: aiMessageError } = await supabase
        .from('chat_messages')
        .insert({
          user_id: session.user.id,
          message: responseWithDisclaimer,
          is_user_message: false,
          sources,
          conversation_id: newMessage.conversationId,
          conversation_title: conversationTitle
        });

      if (aiMessageError) throw aiMessageError;

      setMessages(prev => [...prev, { 
        text: responseWithDisclaimer, 
        isUser: false,
        sources,
        conversationId: newMessage.conversationId,
        conversationTitle
      }]);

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

  const handleRelatedQuestionSelect = (question: string) => {
    handleSendMessage(question);
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question);
    setShowSuggestions(false);
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-gradient-to-b from-chat-background to-chat-secondary">
        <ChatSidebar 
          onNewChat={startNewChat} 
          onChatSelect={handleChatSelect}
        />
        <div className="flex-1 flex flex-col">
          <AppHeader />
          <div className="flex-1 flex flex-col mt-16 relative h-[calc(100vh-4rem)]">
            <MobileNav 
              onNewChat={startNewChat}
              onChatSelect={handleChatSelect}
            />

            <div className="flex flex-col justify-center items-center h-full">
              {messages.length === 0 && !isLoading && (
                <div className="text-center space-y-4 px-4">
                  <h1 className="text-4xl font-bold text-chat-foreground mb-8">
                    What do you want to know?
                  </h1>
                  {showSuggestions && (
                    <SuggestedQuestions
                      onQuestionSelect={handleSuggestedQuestion}
                      onDismiss={() => setShowSuggestions(false)}
                    />
                  )}
                </div>
              )}

              <div 
                ref={messagesContainerRef} 
                className={`flex-1 overflow-y-auto pb-32 md:pb-24 px-4 md:px-8 lg:px-12 space-y-4 w-full ${
                  messages.length === 0 ? 'hidden' : ''
                }`}
              >
                {messages.map((message, index) => (
                  <div key={index} className="space-y-4">
                    <ChatMessage 
                      message={message.text} 
                      isUser={message.isUser}
                      messageId={message.id}
                      isWelcomeMessage={index === 0}
                      sources={message.sources}
                    />
                    {!message.isUser && index === messages.length - 1 && index !== 0 && (
                      <RelatedQuestions
                        currentQuestion={lastUserQuestion}
                        onQuestionSelect={handleRelatedQuestionSelect}
                      />
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start space-x-3 text-chat-primary animate-fade-in px-2 sm:px-4">
                    <Bot className="w-6 h-6 mt-1" />
                    <div className="bg-chat-secondary/80 backdrop-blur-sm rounded-lg p-4 max-w-[80%] shadow-lg border border-gray-800/50">
                      <div className="flex items-center space-x-2 mb-2">
                        <Bot className="w-4 h-4 animate-pulse" />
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
            </div>

            <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Chat;