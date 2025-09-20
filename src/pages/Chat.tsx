import { useRef, useEffect, useState } from 'react';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { ChatWelcome } from '@/components/ChatWelcome';
import { Bot, LogIn, AlertCircle } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';
import { RelatedQuestions } from '@/components/RelatedQuestions';
import { AppSidebar } from '@/components/AppSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ScrollButtons } from '@/components/chat/ScrollButtons';
import { HeaderActions } from '@/components/chat/HeaderActions';
import { useChat } from '@/hooks/useChat';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const Chat = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const isMobile = useIsMobile();
  const location = useLocation();

  const {
    messages,
    loadingMessages,
    loadingMessageIndex,
    showWelcome,
    lastUserQuestion,
    showRelatedQuestions,
    startNewChat,
    loadChatHistory,
    handleSendMessage,
    handleGetDetailedAnswer,
    handleRewrite,
    isLoadingResponse,
    isGuestMode,
    guestId
  } = useChat();

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        setIsAuthenticated(true);
        setUserProfile(session.user);
      } else {
        setIsAuthenticated(false);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("Error checking user session:", error);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (location.state?.initialPrompt && location.state.initialPrompt.trim()) {
      const timer = setTimeout(() => {
        handleSendMessage(location.state.initialPrompt);
        navigate(location.pathname, { replace: true });
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [location, handleSendMessage, navigate]);

  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!messagesContainerRef.current) return;

      const { scrollTop, scrollHeight, clientHeight } =
        messagesContainerRef.current;
      const isAtBottom =
        Math.abs(scrollHeight - clientHeight - scrollTop) < 100;
      const isAtTop = scrollTop < 100;

      setShowScrollUp(!isAtTop);
      setShowScrollDown(!isAtBottom);
    };

    const messagesContainer = messagesContainerRef.current;
    if (messagesContainer) {
      messagesContainer.addEventListener('scroll', handleScroll);
      handleScroll();
    }

    return () => {
      if (messagesContainer) {
        messagesContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    if (messagesContainerRef.current && messages.length > 0) {
      // Remove auto scrolling behavior
      // This was: scrollToBottom();
    }
  }, [messages]);

  const scrollToTop = () => {
    messagesContainerRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  const handleRelatedQuestionSelect = (question: string) => {
    handleSendUserMessage(question);
  };

  const handleSendUserMessage = (message: string) => {
    handleSendMessage(message);
    setTimeout(scrollToBottom, 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col bg-white text-black min-h-0">
          <div className="sticky top-0 z-50 bg-white border-b border-gray-200 h-16 flex-shrink-0">
            <div className="flex items-center justify-between px-4 h-full">
              <AppHeader />
              <div className="flex items-center gap-2">
                {!isAuthenticated && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-black border-gray-300 hover:bg-gray-100 flex items-center gap-2"
                    onClick={() => navigate('/login')}
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                )}
                {isAuthenticated && <HeaderActions onNewChat={startNewChat} />}
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col relative overflow-hidden">
            <div className="flex flex-1 overflow-hidden">
              {showWelcome ? (
                <ChatWelcome onSendMessage={handleSendUserMessage} />
              ) : (
                <div
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto pb-20 md:pb-24 w-full scroll-smooth bg-gray-50 overflow-x-hidden"
                >
                  <div className="w-full max-w-4xl mx-auto pt-2 md:pt-4 pr-[2%] ml-[2%] md:px-8 lg:px-12 min-w-0">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6 max-w-full overflow-hidden">
                      {messages.map((message, index) => {
                        if (!message.isUser && index > 0 && !messages[index-1].isUser) {
                          return null;
                        }
                        
                        return (
                          <ChatMessage
                            key={`message-${index}`}
                            message={message.text}
                            isUser={message.isUser}
                            messageId={message.id}
                            onGetDetailedAnswer={
                              !message.isUser && index !== 0
                                ? () => handleGetDetailedAnswer(message.text)
                                : undefined
                            }
                            onRewrite={
                              !message.isUser && index !== 0
                                ? () => handleRewrite(message.text)
                                : undefined
                            }
                            isWelcomeMessage={index === 0 && !message.isUser && messages.filter(m => !m.isUser).length === 1}
                            sources={message.sources}
                            followUpQuestions={!message.isUser ? message.followUpQuestions : undefined}
                            onQuestionSelect={
                              !message.isUser && index === messages.length - 1 
                                ? handleRelatedQuestionSelect 
                                : undefined
                            }
                          />
                        );
                      })}
                      
                      {isLoadingResponse && (
                        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 mb-6 animate-pulse">
                          <div className="flex items-center space-x-2 mb-2">
                            <Bot className="w-4 h-4 text-gray-600" />
                            <span className="text-gray-600">
                              {loadingMessages[loadingMessageIndex]}
                            </span>
                          </div>
                          <div className="flex space-x-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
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
                <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2 md:p-4">
                  <ChatInput
                    onSendMessage={handleSendUserMessage}
                    disabled={isLoadingResponse}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default Chat;
