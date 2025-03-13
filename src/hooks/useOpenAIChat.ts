
import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Message {
  text: string;
  isUser: boolean;
}

export const useOpenAIChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelRequest = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsProcessing(false);
    }
  };

  const sendMessage = async (messageText: string, userProfile?: any) => {
    if (!messageText.trim()) return;

    // Add user message to the conversation
    const userMessage: Message = { text: messageText, isUser: true };
    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);

    try {
      // Create a new AbortController for this request
      abortControllerRef.current = new AbortController();

      const { data, error } = await supabase.functions.invoke('open-ai-chat', {
        body: {
          message: messageText,
          userProfile,
          conversationHistory: messages
        }
      });

      if (error) {
        console.error('Error sending message to OpenAI:', error);
        toast({
          title: 'Error',
          description: 'Failed to get a response. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      // Add AI response to the conversation
      if (data?.answer) {
        const aiMessage: Message = { text: data.answer, isUser: false };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Error in chat:', error);
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  };

  return {
    messages,
    isProcessing,
    sendMessage,
    cancelRequest,
  };
};
