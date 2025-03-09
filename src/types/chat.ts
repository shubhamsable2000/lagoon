
export interface Message {
  id?: string;
  text: string;
  isUser: boolean;
  sources?: {
    title: string;
    url: string;
  }[];
  conversationId?: string;
  conversationTitle?: string;
  followUpQuestions?: string[];
  voiceSummary?: string; // Added for concise voice responses
}

export interface HeaderActionsProps {
  onNewChat: () => void;
}

export interface ScrollButtonsProps {
  showScrollUp: boolean;
  showScrollDown: boolean;
  onScrollTop: () => void;
  onScrollBottom: () => void;
}
