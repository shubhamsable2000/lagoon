
import { useState, useEffect } from "react";
import { Message } from "@/types/chat";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const LEGAL_DISCLAIMER = "\n\n**** This is not legal advice. Donna is your friendly immigration assistant, but for official legal advice, please consult with a qualified immigration attorney. ****";

const loadingMessages = [
  "Donna is diving into immigration laws to help you... 🤿",
  "Donna is connecting the legal dots for you... 🔄",
  "Donna is crafting a personalized response... ✨",
  "Almost there! Donna is double-checking everything... 🔍",
  "Donna is making sure to give you the most accurate info... ⭐"
];

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [lastUserQuestion, setLastUserQuestion] = useState<string>("");
  const [showRelatedQuestions, setShowRelatedQuestions] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const [showWelcome, setShowWelcome] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const checkSession = async () => {
    // Get profile from sessionStorage
    const storedProfile = sessionStorage.getItem('userProfile');
    if (!storedProfile) {
      navigate("/profile-completion");
      return;
    }

    const profile = JSON.parse(storedProfile);
    setUserInfo(profile);
    
    const welcomeMessage = `Hi ${profile.name || 'there'}! 👋 

I'm Donna, your friendly immigration guide! I specialize in making complex immigration matters feel less overwhelming. Whether you need help understanding visa requirements, planning your next steps, or just want to chat about your immigration journey - I'm here for you! 

As someone on a ${profile.visa_status} visa from ${profile.country_of_origin}, I'll make sure to tailor my advice specifically to your situation. What can I help you with today?${LEGAL_DISCLAIMER}`;
    
    setMessages([{
      text: welcomeMessage,
      isUser: false
    }]);
  };

  const startNewChat = () => {
    if (userInfo) {
      checkSession();
      setCurrentConversationId(undefined);
      setLastUserQuestion("");
      setShowRelatedQuestions(false);
      setShowWelcome(true);
    }
  };

  const handleSendMessage = async (message: string) => {
    setShowWelcome(false);
    const storedProfile = sessionStorage.getItem('userProfile');
    if (!storedProfile) {
      toast({
        title: "Error",
        description: "Please complete your profile first",
        variant: "destructive",
      });
      navigate("/profile-completion");
      return;
    }

    setLastUserQuestion(message);
    setShowRelatedQuestions(true);
    setIsLoading(true);

    const isFirstMessage = messages.length === 1;
    let conversationTitle = '';
    
    if (isFirstMessage) {
      conversationTitle = message.length > 50 
        ? message.substring(0, 47) + '...'
        : message;
    } else {
      conversationTitle = messages[0]?.conversationTitle || '';
    }

    const newMessage = { 
      text: message, 
      isUser: true,
      conversationId: currentConversationId || crypto.randomUUID(),
      conversationTitle
    };

    setMessages(prev => [...prev, newMessage]);
    setCurrentConversationId(newMessage.conversationId);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message,
          userProfile: JSON.parse(storedProfile),
          isFirstMessage,
          isDetailedResponse: false,
          conversationId: newMessage.conversationId
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
      console.log("Received AI response:", answer);

      const formattedResponse = answer
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n\n');

      const sourcesSection = sources && sources.length > 0 
        ? "\n\nReferences:\n" + sources.map((source: { title: string, url: string }) => 
            `• [${source.title}](${source.url})`
          ).join('\n')
        : '';

      const responseWithDisclaimer = `${formattedResponse}${sourcesSection}${LEGAL_DISCLAIMER}`;

      setMessages(prev => [...prev, { 
        text: responseWithDisclaimer, 
        isUser: false,
        sources,
        conversationId: newMessage.conversationId,
        conversationTitle
      }]);

    } catch (error) {
      console.error('Error in chat interaction:', error);
      toast({
        title: "Error",
        description: "Failed to get response from assistant",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Add missing functions
  const loadChatHistory = () => {
    // For now, this is a no-op since we're not using authentication
    console.log("Chat history loading is disabled");
  };

  const handleGetDetailedAnswer = (message: string) => {
    // For now, this is a no-op
    console.log("Detailed answer feature is disabled");
  };

  const handleRewrite = (message: string) => {
    // For now, this is a no-op
    console.log("Rewrite feature is disabled");
  };

  return {
    messages,
    isLoading,
    loadingMessages,
    loadingMessageIndex,
    showWelcome,
    userInfo,
    lastUserQuestion,
    showRelatedQuestions,
    startNewChat,
    handleSendMessage,
    loadChatHistory,
    handleGetDetailedAnswer,
    handleRewrite
  };
};
