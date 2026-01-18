export interface Message {
  id?: string;
  text: string;
  isUser: boolean;
  sources?: { title: string; url: string }[];
  conversationId?: string;
  conversationTitle?: string;
  followUpQuestions?: string[];
}

export interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
  onGetDetailedAnswer?: () => void;
  onRewrite?: () => void;
}

