
import { ChatSidebar } from "@/components/ChatSidebar";
import { ChatWithDonna } from "@/components/ChatWithDonna";
import { AIDocument } from "@/components/AIDocument";
import { useState } from "react";

export function Chat() {
  const [currentView, setCurrentView] = useState<"chat" | "document">("chat");
  const [currentConversationId, setCurrentConversationId] = useState<string>();

  const handleNewChat = () => {
    setCurrentView("chat");
    setCurrentConversationId(undefined);
  };

  const handleChatSelect = (conversationId: string) => {
    setCurrentView("chat");
    setCurrentConversationId(conversationId);
  };

  const handleAIDocumentClick = () => {
    setCurrentView("document");
  };

  return (
    <div className="flex h-screen w-full bg-black">
      <ChatSidebar 
        onNewChat={handleNewChat} 
        onChatSelect={handleChatSelect}
        onAIDocumentClick={handleAIDocumentClick}
      />
      <main className="flex-1 relative">
        {currentView === "chat" ? (
          <ChatWithDonna />
        ) : (
          <AIDocument />
        )}
      </main>
    </div>
  );
}

