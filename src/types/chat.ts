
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
