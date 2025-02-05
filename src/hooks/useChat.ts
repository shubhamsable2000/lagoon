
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
    const { data: { session } } = await supabase.auth.getSession();
    const guestId = localStorage.getItem('guest_id');
    
    if (!session && !guestId) {
      setShowWelcome(true);
      return;
    }

    try {
      if (session) {
        console.log("Fetching profile for user:", session.user.id);
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileError) {
          console.error("Error fetching profile:", profileError);
          navigate("/onboarding");
          return;
        }

        if (!profile) {
          console.error("No profile found for user");
          navigate("/onboarding");
          return;
        }

        console.log("Retrieved profile:", profile);
        setUserInfo(profile);
      } else if (guestId) {
        const { data: guestProfile, error: guestError } = await supabase
          .from('guest_profiles')
          .select('*')
          .eq('id', guestId)
          .single();

        if (guestError || !guestProfile) {
          console.error("Error fetching guest profile:", guestError);
          localStorage.removeItem('guest_id');
          setShowWelcome(true);
          return;
        }

        setUserInfo({ ...guestProfile, isGuest: true });
      }
      
      const welcomeMessage = `Hi ${userInfo?.name || 'there'}! 👋 

I'm Donna, your friendly immigration guide! I specialize in making complex immigration matters feel less overwhelming. Whether you need help understanding visa requirements, planning your next steps, or just want to chat about your immigration journey - I'm here for you! 

As someone on a ${userInfo?.visa_status} visa from ${userInfo?.country_of_origin}, I'll make sure to tailor my advice specifically to your situation. What can I help you with today?${LEGAL_DISCLAIMER}`;
      
      setMessages([{
        text: welcomeMessage,
        isUser: false
      }]);
    } catch (error) {
      console.error("Error checking session:", error);
      if (!userInfo?.isGuest) {
        navigate("/onboarding");
      }
    }
  };

  const loadChatHistory = async (conversationId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      console.error("No session found");
      return;
    }

    try {
      const { data: chatMessages, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      if (chatMessages && chatMessages.length > 0) {
        const formattedMessages = chatMessages.map(msg => ({
          text: msg.message,
          isUser: msg.is_user_message,
          id: msg.id,
          sources: msg.sources as { title: string; url: string; }[] | undefined,
          conversationId: msg.conversation_id,
          conversationTitle: msg.conversation_title
        }));

        setMessages(formattedMessages);
        setCurrentConversationId(conversationId);
        setShowWelcome(false);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
      toast({
        title: "Error",
        description: "Failed to load chat history",
        variant: "destructive",
      });
    }
  };

  const startNewChat = () => {
    if (userInfo) {
      checkSession(); // This will reset to the welcome message
      setCurrentConversationId(undefined);
      setLastUserQuestion("");
      setShowRelatedQuestions(false);
      setShowWelcome(true);
    }
  };

  const handleGetDetailedAnswer = async (originalResponse: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    const guestId = localStorage.getItem('guest_id');
    
    if (!session && !guestId) {
      toast({
        title: "Error",
        description: "Unable to process request. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: lastUserQuestion,
          userProfile: userInfo,
          isFirstMessage: false,
          isDetailedResponse: true,
          conversationId: currentConversationId
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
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
        conversationId: currentConversationId,
        conversationTitle: messages[0]?.conversationTitle
      }]);

      if (!userInfo?.isGuest) {
        const { error: insertError } = await supabase
          .from('chat_messages')
          .insert([
            {
              user_id: session?.user.id,
              message: responseWithDisclaimer,
              is_user_message: false,
              sources,
              conversation_id: currentConversationId,
              conversation_title: messages[0]?.conversationTitle
            }
          ]);

        if (insertError) throw insertError;
      }
    } catch (error) {
      console.error('Error getting detailed answer:', error);
      toast({
        title: "Error",
        description: "Failed to get detailed response",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRewrite = async (originalResponse: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    const guestId = localStorage.getItem('guest_id');
    
    if (!session && !guestId) {
      toast({
        title: "Error",
        description: "Unable to process request. Please try again.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: lastUserQuestion,
          userProfile: userInfo,
          isFirstMessage: false,
          isDetailedResponse: false,
          rewrite: true
        },
      });

      if (response.error) throw response.error;

      const { answer, sources } = response.data;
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
        sources
      }]);

      if (!userInfo?.isGuest) {
        const { error: insertError } = await supabase
          .from('chat_messages')
          .insert([
            {
              user_id: session?.user.id,
              message: responseWithDisclaimer,
              is_user_message: false,
              sources
            }
          ]);

        if (insertError) throw insertError;
      }
    } catch (error) {
      console.error('Error rewriting response:', error);
      toast({
        title: "Error",
        description: "Failed to rewrite response",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    setShowWelcome(false);
    const { data: { session } } = await supabase.auth.getSession();
    const guestId = localStorage.getItem('guest_id');
    
    if (!session && !guestId) {
      toast({
        title: "Error",
        description: "Unable to send message. Please try again.",
        variant: "destructive",
      });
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
      if (!userInfo?.isGuest) {
        const { error: userMessageError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: session?.user.id,
            message: message,
            is_user_message: true,
            conversation_id: newMessage.conversationId,
            conversation_title: conversationTitle
          });

        if (userMessageError) throw userMessageError;
      }

      const response = await supabase.functions.invoke('chat', {
        body: { 
          message,
          userProfile: userInfo,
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

      if (!userInfo?.isGuest) {
        const { error: aiMessageError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: session?.user.id,
            message: responseWithDisclaimer,
            is_user_message: false,
            sources,
            conversation_id: newMessage.conversationId,
            conversation_title: conversationTitle
          });

        if (aiMessageError) throw aiMessageError;
      }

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
    loadChatHistory,
    handleSendMessage,
    handleGetDetailedAnswer,
    handleRewrite
  };
};
