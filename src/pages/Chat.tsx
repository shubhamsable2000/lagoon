
import { useRef, useEffect, useState } from 'react';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { ChatWelcome } from '@/components/ChatWelcome';
import { Bot, LogIn, Menu, X, AlertCircle } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';
import { RelatedQuestions } from '@/components/RelatedQuestions';
import { ChatSidebar } from '@/components/ChatSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ScrollButtons } from '@/components/chat/ScrollButtons';
import { HeaderActions } from '@/components/chat/HeaderActions';
import { useChat } from '@/hooks/useChat';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const Chat = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const isMobile = useIsMobile();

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

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error('Session check error:', error);
        setIsLoading(false);
        setIsAuthenticated(false);
        return;
      }

      if (!session?.user) {
        setIsLoading(false);
        setIsAuthenticated(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, is_onboarded, visa_status, country_of_origin')
        .eq('id', session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error('Profile check error:', profileError);
        toast({
          title: 'Error',
          description: 'Could not verify profile status.',
          variant: 'destructive',
        });
        setIsLoading(false);
        setIsAuthenticated(false);
        return;
      }

      if (
        !profile ||
        !profile.is_onboarded ||
        !profile.visa_status ||
        !profile.country_of_origin
      ) {
        toast({
          title: 'Profile Incomplete',
          description: 'Please complete your profile to continue.',
          duration: 5000,
        });
        navigate('/onboarding');
        return;
      }

      setUserProfile(profile);
      setIsAuthenticated(true);
      setIsLoading(false);
    } catch (error) {
      console.error('Profile check error:', error);
      setIsLoading(false);
      setIsAuthenticated(false);
    }
  };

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

  // Add effect to scroll to bottom when messages change
  useEffect(() => {
    if (messagesContainerRef.current && messages.length > 0) {
      scrollToBottom();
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
    handleSendMessage(question);
  };

  // Modified handler to scroll to bottom after sending a message
  const handleSendUserMessage = (message: string) => {
    handleSendMessage(message);
    // Add a small delay to ensure the DOM has updated
    setTimeout(scrollToBottom, 100);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-chat-background to-chat-secondary flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-chat-primary"></div>
      </div>
    );
  }

  // Get all user messages to display properly
  const userMessages = messages.filter(m => m.isUser);
  const aiMessages = messages.filter(m => !m.isUser);

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-black">
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/70 z-40 md:hidden backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        <div
          className={`${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed inset-y-0 left-0 z-50 w-72 md:hidden transition-transform duration-200 ease-in-out bg-[#221F26] border-r border-white/20 shadow-2xl`}
        >
          {isAuthenticated ? (
            <ChatSidebar
              onNewChat={() => {
                startNewChat();
                setIsMobileMenuOpen(false);
              }}
              onChatSelect={(id) => {
                loadChatHistory(id);
                setIsMobileMenuOpen(false);
              }}
            />
          ) : (
            <div className="flex flex-col h-full p-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">Guest Mode</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <Bot className="h-16 w-16 text-white opacity-70" />
                <h3 className="text-lg font-medium text-white text-center">
                  You're in Guest Mode
                </h3>
                <p className="text-center text-white/80 px-4 mb-2">
                  Sign in to get personalized answers based on your visa status, save your conversations, and access your chat history.
                </p>
                <div className="flex flex-col w-full gap-3 mt-2">
                  <Button
                    className="w-full bg-white hover:bg-gray-200 text-black"
                    onClick={() => navigate('/login?signup=true')}
                  >
                    Sign Up
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full border-gray-700 bg-transparent text-white hover:bg-white/10"
                    onClick={() => navigate('/login')}
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    Log In
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="hidden md:block">
          {isAuthenticated ? (
            <ChatSidebar
              onNewChat={startNewChat}
              onChatSelect={loadChatHistory}
            />
          ) : (
            <div className="w-72 border-r border-white/10 bg-[#221F26] text-white h-full mt-[3rem]">
              <div className="flex flex-col h-screen p-4">
                <div className="flex-1 flex flex-col items-center justify-center p-4">
                  <div className="space-y-4 text-center">
                    <Bot className="h-16 w-16 mx-auto text-white opacity-60" />
                    <h3 className="text-xl font-semibold text-white">
                      Guest Mode
                    </h3>
                    <p className="text-white/70 text-sm max-w-[250px] mx-auto">
                      Sign in to get personalized response, save your
                      conversations and access your chat history
                    </p>
                  </div>
                  <div className="pt-4 space-y-3">
                    <Button
                      variant="default"
                      className="w-full bg-white hover:bg-gray-200 text-black font-semibold rounded-md py-6"
                      onClick={() => navigate('/login?signup=true')}
                    >
                      Sign Up
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full border-gray-600 bg-transparent text-white hover:bg-white/10 rounded-md py-6"
                      onClick={() => navigate('/login')}
                    >
                      <LogIn className="mr-2 h-4 w-4" />
                      Log in
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between px-4 bg-black border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="md:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/10"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  {isMobileMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </Button>
              </div>
              <AppHeader />
            </div>
            <div className="flex items-center gap-2">
              {!isAuthenticated && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-white border-white/20 hover:bg-white/10 flex items-center gap-2"
                  onClick={() => navigate('/login')}
                >
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              )}
              {isAuthenticated && <HeaderActions onNewChat={startNewChat} />}
            </div>
          </div>

          {!isAuthenticated && isMobile && (
            <div className="bg-white/5 border-y border-white/10 px-4 py-3 flex items-center justify-between mt-4 shadow-md">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-white" />
                <span className="text-sm font-medium text-white">Your chats are saved in this browser. Sign in for personalized help.</span>
              </div>
              <Button 
                variant="default" 
                size="sm" 
                className="bg-white hover:bg-gray-200 text-black font-medium px-3 py-1"
                onClick={() => navigate('/login')}
              >
                Sign in
              </Button>
            </div>
          )}

          <div className="flex-1 flex flex-col mt-16 relative h-[calc(100vh-4rem)]">
            <div className="flex flex-1 overflow-hidden">
              {showWelcome ? (
                <ChatWelcome onSendMessage={handleSendUserMessage} />
              ) : (
                <div
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto pb-32 md:pb-24 px-4 md:px-8 lg:px-12 w-full scroll-smooth"
                >
                  <div className="max-w-4xl mx-auto">
                    {userMessages.map((message, index) => (
                      <ChatMessage
                        key={`user-${index}`}
                        message={message.text}
                        isUser={true}
                        messageId={message.id}
                      />
                    ))}
                    
                    {aiMessages.map((message, index) => (
                      <div key={`ai-${index}`} className="animate-fade-in">
                        <ChatMessage
                          message={message.text}
                          isUser={false}
                          onGetDetailedAnswer={
                            index !== 0
                              ? () => handleGetDetailedAnswer(message.text)
                              : undefined
                          }
                          onRewrite={
                            index !== 0
                              ? () => handleRewrite(message.text)
                              : undefined
                          }
                          isWelcomeMessage={index === 0 && aiMessages.length === 1}
                          messageId={message.id}
                          sources={message.sources}
                          followUpQuestions={message.followUpQuestions}
                          onQuestionSelect={index === aiMessages.length - 1 ? handleRelatedQuestionSelect : undefined}
                        />
                        {index === aiMessages.length - 1 && index !== 0 && (
                          <RelatedQuestions
                            currentQuestion={lastUserQuestion}
                            onQuestionSelect={handleRelatedQuestionSelect}
                          />
                        )}
                      </div>
                    ))}
                    
                    {isLoadingResponse && (
                      <div className="bg-black/50 backdrop-blur-sm rounded-lg shadow-lg p-6 mb-6 animate-pulse border border-gray-800">
                        <div className="flex items-center space-x-2 mb-2">
                          <Bot className="w-4 h-4 text-white" />
                          <span className="text-gray-300">
                            {loadingMessages[loadingMessageIndex]}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    )}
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
                <div className="fixed bottom-0 left-0 right-0 md:left-72">
                  {!isAuthenticated && isMobile && (
                    <div className="bg-black/80 backdrop-blur-sm p-3 border-t border-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-white/70">Guest conversations are saved for this browser session</p>
                        <Button
                          variant="link"
                          className="text-white text-xs p-0 h-auto"
                          onClick={() => navigate('/login')}
                        >
                          Sign in
                        </Button>
                      </div>
                    </div>
                  )}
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
