```typescript
import { useState, useEffect, useRef } from "react";
import { ChatMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { ChatWelcome } from "@/components/ChatWelcome";
import { Bot, ArrowUp, ArrowDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AppHeader } from "@/components/AppHeader";
import { RelatedQuestions } from "@/components/RelatedQuestions";
import { ChatSidebar } from "@/components/ChatSidebar";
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
  "Donna is diving into immigration laws to help you... 🤿",
  "Donna is connecting the legal dots for you... 🔄",
  "Donna is crafting a personalized response... ✨",
  "Almost there! Donna is double-checking everything... 🔍",
  "Donna is making sure to give you the most accurate info... ⭐"
];

const LEGAL_DISCLAIMER = "\n\n**** This is not legal advice. Donna is your friendly immigration assistant, but for official legal advice, please consult with a qualified immigration attorney. ****";

const ScrollButtons = ({ 
  showScrollUp, 
  showScrollDown, 
  onScrollTop, 
  onScrollBottom 
}: { 
  showScrollUp: boolean;
  showScrollDown: boolean;
  onScrollTop: () => void;
  onScrollBottom: () => void;
}) => {
  return (
    <div className="fixed right-4 bottom-24 space-y-2 z-50">
      {showScrollUp && (
        <Button
          variant="secondary"
          size="icon"
          onClick={onScrollTop}
          className="rounded-full shadow-lg bg-chat-primary hover:bg-chat-primary/90 w-10 h-10 transition-all duration-200 ease-in-out"
        >
          <ArrowUp className="h-5 w-5 text-white" />
        </Button>
      )}
      {showScrollDown && (
        <Button
          variant="secondary"
          size="icon"
          onClick={onScrollBottom}
          className="rounded-full shadow-lg bg-chat-primary hover:bg-chat-primary/90 w-10 h-10 transition-all duration-200 ease-in-out"
        >
          <ArrowDown className="h-5 w-5 text-white" />
        </Button>
      )}
    </div>
  );
};

const HeaderActions = ({ onNewChat }: { onNewChat: () => void }) => {
  return (
    <div className="md:hidden">
      <Button
        onClick={onNewChat}
        size="sm"
        className="bg-chat-primary hover:bg-chat-primary/90"
      >
        <Plus className="h-4 w-4 mr-2" />
        New Chat
      </Button>
    </div>
  );
};

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [lastUserQuestion, setLastUserQuestion] = useState<string>("");
  const [showRelatedQuestions, setShowRelatedQuestions] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const [showWelcome, setShowWelcome] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const messagesContainerRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const handleScroll = () => {
      if (!messagesContainerRef.current) return;
      
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 100;
      const isAtTop = scrollTop < 100;
      
      setShowScrollUp(!isAtTop);
      setShowScrollDown(!isAtBottom);
    };

    const messagesContainer = messagesContainerRef.current;
    if (messagesContainer) {
      messagesContainer.addEventListener('scroll', handleScroll);
      // Trigger initial check
      handleScroll();
    }

    return () => {
      if (messagesContainer) {
        messagesContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  const scrollToTop = () => {
    messagesContainerRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  };

  const startNewChat = () => {
    if (userInfo) {
      setShowWelcome(true);
      setMessages([]);
      setCurrentConversationId(undefined);
      setLastUserQuestion("");
      setShowRelatedQuestions(false);

      // Add the welcome message with the user's profile information
      const welcomeMessage = [
        `Hi ${userInfo.name || 'there'}! 👋`,
        "",
        "I'm Donna, your friendly immigration guide! I specialize in making complex immigration matters feel less overwhelming. Whether you need help understanding visa requirements, planning your next steps, or just want to chat about your immigration journey - I'm here for you!",
        "",
        `As someone on a ${userInfo.visa_status} visa from ${userInfo.country_of_origin}, I'll make sure to tailor my advice specifically to your situation. What can I help you with today?${LEGAL_DISCLAIMER}`
      ].join("\n");
      
      setMessages([{
        text: welcomeMessage,
        isUser: false,
        conversationId: undefined,
        conversationTitle: undefined
      }]);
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
      
      const welcomeMessage = [
        `Hi ${profile.name || 'there'}! 👋`,
        "",
        "I'm Donna, your friendly immigration guide! I specialize in making complex immigration matters feel less overwhelming. Whether you need help understanding visa requirements, planning your next steps, or just want to chat about your immigration journey - I'm here for you!",
        "",
        `As someone on a ${profile.visa_status} visa from ${profile.country_of_origin}, I'll make sure to tailor my advice specifically to your situation. What can I help you with today?${LEGAL_DISCLAIMER}`
      ].join("\n");
      
      setMessages([{
        text: welcomeMessage,
        isUser: false
      }]);
      
      const { data: chatHistory } = await supabase
        .from('chat_messages')
        .select('id')
        .eq('user_id', profile.id)
        .limit(1);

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
        setShowWelcome(false);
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

  const handleChatSelect = async (conversationId: string) => {
    setShowWelcome(false); // Make sure to hide welcome screen when selecting a chat
    await loadChatHistory(conversationId);
  };

  const handleSendMessage = async (message: string) => {
    setShowWelcome(false);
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
    let conversationTitle = '';
    
    if (isFirstMessage) {
      conversationTitle = message.length > 50 
        ? message.substring(0, 47) + '...'
        : message;
    } else {
      conversationTitle = messages[0]?.conversationTitle || '';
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

      // Reload the saved chats after adding new messages
      loadChatHistory();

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

  const handleGetDetailedAnswer = async (originalResponse: string) => {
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

    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: lastUserQuestion,
          userProfile: userInfo,
          isFirstMessage: false,
          isDetailedResponse: true
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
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

      setMessages(prev => [...prev, { 
        text: responseWithDisclaimer, 
        isUser: false,
        sources
      }]);

      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert([
          {
            user_id: userInfo.id,
            message: responseWithDisclaimer,
            is_user_message: false,
            sources
          }
        ]);

      if (insertError) throw insertError;
    } catch (error) {
      console.error('Error getting detailed answer:', error);
      toast({
        title: "Error",
        description: "Failed to get detailed response",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRewrite = async (originalResponse: string) => {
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

    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: lastUserQuestion,
          userProfile: userInfo,
          isFirstMessage: false,
          isDetailedResponse: false,
          rewrite: true
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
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

      setMessages(prev => [...prev, { 
        text: responseWithDisclaimer, 
        isUser: false,
        sources
      }]);

      const { error: insertError } = await supabase
        .from('chat_messages')
        .insert([
          {
            user_id: userInfo.id,
            message: responseWithDisclaimer,
            is_user_message: false,
            sources
          }
        ]);

      if (insertError) throw insertError;
    } catch (error) {
      console.error('Error rewriting response:', error);
      toast({
        title: "Error",
        description: "Failed to rewrite response",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-gradient-to-b from-chat-background to-chat-secondary">
        <div className="hidden md:block">
          <ChatSidebar 
            onNewChat={startNewChat} 
            onChatSelect={handleChatSelect}
          />
        </div>
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between px-4">
            <AppHeader />
            <HeaderActions onNewChat={startNewChat} />
          </div>
          <div className="flex-1 flex flex-col mt-16 relative h-[calc(100vh-4rem)]">
            <div className="flex flex-1 overflow-hidden">
              {showWelcome ? (
                <ChatWelcome onSendMessage={handleSendMessage} />
              ) : (
                <div 
                  ref={messagesContainerRef} 
                  className="flex-1 overflow-y-auto pb-32 md:pb-24 px-4 md:px-8 lg:px-12 space-y-4 w-full scroll-smooth"
                >
                  {messages.map((message, index) => (
                    <div key={index} className="space-y-4 animate-fade-in">
                      <ChatMessage 
                        message={message.text} 
                        isUser={message.isUser}
                        onGetDetailedAnswer={
                          !message.isUser ? 
                          () => handleGetDetailedAnswer(message.text) : 
                          undefined
                        }
                        onRewrite={
                          !message.isUser && index !== 0 ? 
                          () => handleRewrite(message.text) : 
                          undefined
                        }
                        isWelcomeMessage={index === 0}
                        messageId={message.id}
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
                      <Bot className="w-6 h-6 mt-1 animate-bounce" />
                      <div className="bg-chat-secondary/80 backdrop-blur-sm rounded-lg p-4 max-w-[80%] shadow-lg border border-gray-800/50">
                        <div className="flex items-center space-x-2 mb-2">
                          <Bot className="w-4 h-4 animate-pulse" />
                          <span className="text-chat-foreground animate-fade-in">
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
              )}
            </div>

            {!showWelcome && (
              <>
                <ScrollButtons 
                  showScrollUp={showScrollUp}
                  showScrollDown={showScrollDown}
                  onScrollTop={scrollToTop}
                  onScrollBottom={scrollToBottom}
                />
                <ChatInput onSendMessage={handleSendMessage} disabled={isLoading} />
              </>
            )}
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
```
