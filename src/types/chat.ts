
export interface Message {
  text: string;
  isUser: boolean;
  id?: string;
  sources?: { title: string; url: string }[];
  conversationId?: string;
  conversationTitle?: string;
  followUpQuestions?: string[];
}

export interface ScrollButtonsProps {
  showScrollUp: boolean;
  showScrollDown: boolean;
  onScrollTop: () => void;
  onScrollBottom: () => void;
}

export interface HeaderActionsProps {
  onNewChat: () => void;
}
