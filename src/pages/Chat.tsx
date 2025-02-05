
import { useRef, useEffect, useState } from 'react';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { ChatWelcome } from '@/components/ChatWelcome';
import { Bot, Scale } from 'lucide-react';
import { AppHeader } from '@/components/AppHeader';
import { RelatedQuestions } from '@/components/RelatedQuestions';
import { ChatSidebar } from '@/components/ChatSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ScrollButtons } from '@/components/chat/ScrollButtons';
import { HeaderActions } from '@/components/chat/HeaderActions';
import { useChat } from '@/hooks/useChat';

const Chat = () => {
  const {
    messages,
    isLoading,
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
  } = useChat();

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

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-gradient-to-b from-chat-background to-chat-secondary">
        <div className="hidden md:block">
          <ChatSidebar
            onNewChat={startNewChat}
            onChatSelect={loadChatHistory}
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
                          !message.isUser
                            ? () => handleGetDetailedAnswer(message.text)
                            : undefined
                        }
                        onRewrite={
                          !message.isUser && index !== 0
                            ? () => handleRewrite(message.text)
                            : undefined
                        }
                        isWelcomeMessage={index === 0}
                        messageId={message.id}
                      />
                      {!message.isUser &&
                        index === messages.length - 1 &&
                        index !== 0 && (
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
                          <div
                            className="w-2 h-2 bg-chat-primary rounded-full animate-bounce"
                            style={{ animationDelay: '0ms' }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-chat-primary rounded-full animate-bounce"
                            style={{ animationDelay: '150ms' }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-chat-primary rounded-full animate-bounce"
                            style={{ animationDelay: '300ms' }}
                          ></div>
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
                <div className="fixed bottom-0 left-0 right-0 md:left-72">
                  <ChatInput
                    onSendMessage={handleSendMessage}
                    disabled={isLoading}
                  />
                  <div className="bg-black/80 backdrop-blur-sm border-t border-white/10 py-3">
                    <div className="max-w-[100%] mx-auto px-4">
                      <div className="flex items-center justify-center space-x-2 text-white/80">
                        <Scale className="w-4 h-4 animate-pulse text-chat-primary" />
                        <span className="text-sm">
                          Talk with top lawyers{" "}
                          <span className="bg-chat-primary/20 text-chat-primary px-2 py-0.5 rounded-full text-xs font-medium">
                            Coming Soon
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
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
