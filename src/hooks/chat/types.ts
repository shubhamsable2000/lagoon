
export interface ChatState {
  messages: Array<{
    text: string;
    isUser: boolean;
    id?: string;
    sources?: { title: string; url: string }[];
    conversationId?: string;
    conversationTitle?: string;
  }>;
  isLoading: boolean;
  lastUserQuestion: string;
  showRelatedQuestions: boolean;
  currentConversationId?: string;
  showWelcome: boolean;
  userInfo: any;
  loadingMessageIndex: number;
}

export interface ChatActions {
  startNewChat: () => void;
  handleLogout: () => void;
  loadChatHistory: (conversationId: string) => Promise<void>;
  handleSendMessage: (message: string) => Promise<void>;
  handleGetDetailedAnswer: (originalResponse: string) => Promise<void>;
  handleRewrite: (originalResponse: string) => Promise<void>;
}
