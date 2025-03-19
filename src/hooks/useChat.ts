
import { useState, useEffect, useCallback } from "react";
import { Message } from "@/types/chat";
import { supabase, ensureGuestProfile, getGuestId } from "@/integrations/supabase/client";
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
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [lastUserQuestion, setLastUserQuestion] = useState<string>("");
  const [showRelatedQuestions, setShowRelatedQuestions] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string>();
  const [showWelcome, setShowWelcome] = useState(true);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [guestId, setGuestId] = useState<string>("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Add this missing state variable
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkSession();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoadingResponse) {
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoadingResponse]);

  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      console.log("No session found, using guest mode");
      setIsGuestMode(true);
      const gId = await ensureGuestProfile();
      setGuestId(gId);
      initGuestMode();
      return;
    }

    try {
      console.log("Fetching profile for user:", session.user.id);
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileError) {
        console.error("Error fetching profile:", profileError);
        setIsGuestMode(true);
        const gId = await ensureGuestProfile();
        setGuestId(gId);
        initGuestMode();
        return;
      }

      if (!profile) {
        console.error("No profile found for user");
        setIsGuestMode(true);
        const gId = await ensureGuestProfile();
        setGuestId(gId);
        initGuestMode();
        return;
      }

      console.log("Retrieved profile:", profile);
      setUserInfo(profile);
      
      const welcomeMessage = `Hi ${profile.name || 'there'}! 👋 

I'm Donna, your friendly immigration guide! I specialize in making complex immigration matters feel less overwhelming. Whether you need help understanding visa requirements, planning your next steps, or just want to chat about your immigration journey - I'm here for you! 

As someone on a ${profile.visa_status} visa from ${profile.country_of_origin}, I'll make sure to tailor my advice specifically to your situation. What can I help you with today?${LEGAL_DISCLAIMER}`;
      
      setMessages([{
        text: welcomeMessage,
        isUser: false
      }]);
    } catch (error) {
      console.error("Error checking session:", error);
      setIsGuestMode(true);
      const gId = await ensureGuestProfile();
      setGuestId(gId);
      initGuestMode();
    }
  };

  const initGuestMode = () => {
    const welcomeMessage = `Hi there! 👋 

I'm Donna, your friendly immigration guide! I specialize in making complex immigration matters feel less overwhelming. Whether you need help understanding visa requirements, planning your next steps, or just want to chat about your immigration journey - I'm here for you!

Note: You're currently using guest mode. Your conversations will be saved for this browser session. Sign in to access your chat history from any device and get more personalized assistance.

What can I help you with today?${LEGAL_DISCLAIMER}`;
    
    setMessages([{
      text: welcomeMessage,
      isUser: false
    }]);
  };

  const loadChatHistory = async (conversationId: string) => {
    if (isGuestMode) {
      try {
        // Load guest chat history
        const { data: chatMessages, error } = await supabase
          .from('guest_chat_messages')
          .select('*')
          .eq('guest_id', guestId)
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
        console.error('Error loading guest chat history:', error);
        toast({
          title: "Error",
          description: "Failed to load chat history",
          variant: "destructive",
        });
      }
      return;
    }

    // For authenticated users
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
    if (isGuestMode) {
      initGuestMode();
      setCurrentConversationId(undefined);
      setLastUserQuestion("");
      setShowRelatedQuestions(false);
      setShowWelcome(true);
      return;
    }

    if (userInfo) {
      checkSession(); // This will reset to the welcome message
      setCurrentConversationId(undefined);
      setLastUserQuestion("");
      setShowRelatedQuestions(false);
      setShowWelcome(true);
    }
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Logged out successfully",
      });
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "An error occurred during logout",
        variant: "destructive",
      });
    }
  };

  const handleGetDetailedAnswer = async (originalResponse: string) => {
    setIsLoadingResponse(true);

    // For guest users
    if (isGuestMode) {
      try {
        const response = await supabase.functions.invoke('chat', {
          body: { 
            message: lastUserQuestion,
            userProfile: { 
              visa_status: "unknown", 
              country_of_origin: "unknown"
            },
            isFirstMessage: false,
            isDetailedResponse: true,
            conversationId: currentConversationId,
            isGuestMode: true,
            guestId: guestId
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
          conversationId: currentConversationId
        }]);

        // Save to guest_chat_messages table
        const { error: insertError } = await supabase
          .from('guest_chat_messages')
          .insert([
            {
              guest_id: guestId,
              message: responseWithDisclaimer,
              is_user_message: false,
              sources,
              conversation_id: currentConversationId,
              conversation_title: messages[0]?.conversationTitle
            }
          ]);

        if (insertError) throw insertError;
        return;
      } catch (error) {
        console.error('Error getting detailed answer for guest:', error);
        toast({
          title: "Error",
          description: "Failed to get detailed response",
          variant: "destructive",
        });
      } finally {
        setIsLoadingResponse(false);
      }
      return;
    }

    // For authenticated users
    const { data: { session } } = await supabase.auth.getSession();
    
    // If this is a guest and there's no user profile, create a default one
    const profile = userInfo || { 
      visa_status: "unknown", 
      country_of_origin: "unknown"
    };

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: lastUserQuestion,
          userProfile: profile,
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

      // Only save to database if authenticated
      if (session) {
        const { error: insertError } = await supabase
          .from('chat_messages')
          .insert([
            {
              user_id: session.user.id,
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
      setIsLoadingResponse(false);
    }
  };

  const handleRewrite = async (originalResponse: string) => {
    setIsLoadingResponse(true);
    
    // For guest users
    if (isGuestMode) {
      try {
        const response = await supabase.functions.invoke('chat', {
          body: { 
            message: lastUserQuestion,
            userProfile: { 
              visa_status: "unknown", 
              country_of_origin: "unknown"
            },
            isFirstMessage: false,
            isDetailedResponse: false,
            rewrite: true,
            isGuestMode: true,
            guestId: guestId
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

        // Save to guest_chat_messages table
        const { error: insertError } = await supabase
          .from('guest_chat_messages')
          .insert([
            {
              guest_id: guestId,
              message: responseWithDisclaimer,
              is_user_message: false,
              sources,
              conversation_id: currentConversationId,
              conversation_title: messages[0]?.conversationTitle
            }
          ]);

        if (insertError) throw insertError;
        return;
      } catch (error) {
        console.error('Error rewriting response for guest:', error);
        toast({
          title: "Error",
          description: "Failed to rewrite response",
          variant: "destructive",
        });
      } finally {
        setIsLoadingResponse(false);
      }
      return;
    }

    // For authenticated users
    const { data: { session } } = await supabase.auth.getSession();
    
    // If this is a guest and there's no user profile, create a default one
    const profile = userInfo || { 
      visa_status: "unknown", 
      country_of_origin: "unknown"
    };

    try {
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: lastUserQuestion,
          userProfile: profile,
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

      // Only save to database if authenticated
      if (session) {
        const { error: insertError } = await supabase
          .from('chat_messages')
          .insert([
            {
              user_id: session.user.id,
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
      setIsLoadingResponse(false);
    }
  };

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isLoadingResponse) return;
    
    // Hide welcome screen when first message is sent
    if (showWelcome) {
      setShowWelcome(false);
    }
    
    setLastUserQuestion(message);
    setShowRelatedQuestions(true);
    setIsLoadingResponse(true);

    // Generate a unique conversation ID if this is a new conversation
    const chatConversationId = currentConversationId || crypto.randomUUID();
    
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
      conversationId: chatConversationId,
      conversationTitle
    };

    setMessages(prev => [...prev, newMessage]);
    setCurrentConversationId(chatConversationId);

    try {
      // For guest users
      if (isGuestMode) {
        console.log("Sending guest message with guestId:", guestId);
        
        // Save guest message to the database
        const { error: guestMessageError } = await supabase
          .from('guest_chat_messages')
          .insert({
            guest_id: guestId,
            message: message,
            is_user_message: true,
            conversation_id: chatConversationId,
            conversation_title: conversationTitle
          });

        if (guestMessageError) {
          console.error("Error saving guest message:", guestMessageError);
          throw guestMessageError;
        }

        // Get response from AI for guest
        const response = await supabase.functions.invoke('chat', {
          body: { 
            message,
            userProfile: { 
              visa_status: "unknown", 
              country_of_origin: "unknown"
            },
            isFirstMessage,
            isDetailedResponse: false,
            conversationId: chatConversationId,
            isGuestMode: true,
            guestId: guestId
          },
        });

        if (response.error) throw response.error;

        const { answer, sources, followUpQuestions } = response.data;
        console.log("Received guest AI response:", { answer, sources, followUpQuestions });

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

        // Save AI response to guest_chat_messages
        const { error: guestAiMessageError } = await supabase
          .from('guest_chat_messages')
          .insert({
            guest_id: guestId,
            message: responseWithDisclaimer,
            is_user_message: false,
            sources,
            conversation_id: chatConversationId,
            conversation_title: conversationTitle,
            comprehensive_mode: false,
            follow_up_questions: followUpQuestions
          });

        if (guestAiMessageError) {
          console.error("Error saving guest AI response:", guestAiMessageError);
          throw guestAiMessageError;
        }

        setMessages(prev => [...prev, { 
          text: responseWithDisclaimer, 
          isUser: false,
          sources,
          conversationId: chatConversationId,
          conversationTitle,
          followUpQuestions
        }]);
        
        return;
      }

      // For authenticated users
      const { data: { session } } = await supabase.auth.getSession();
      
      // If this is a guest and there's no user profile, create a default one
      const profile = userInfo || { 
        visa_status: "unknown", 
        country_of_origin: "unknown"
      };

      // Only save to database if authenticated
      if (session) {
        const { error: userMessageError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: session.user.id,
            message: message,
            is_user_message: true,
            conversation_id: chatConversationId,
            conversation_title: conversationTitle
          });

        if (userMessageError) throw userMessageError;
      }

      const response = await supabase.functions.invoke('chat', {
        body: { 
          message,
          userProfile: profile,
          isFirstMessage,
          isDetailedResponse: false,
          conversationId: chatConversationId
        },
      });

      if (response.error) throw response.error;

      const { answer, sources, followUpQuestions } = response.data;
      console.log("Received AI response:", { answer, sources, followUpQuestions });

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

      // Only save AI response to database if authenticated
      if (session) {
        const { error: aiMessageError } = await supabase
          .from('chat_messages')
          .insert({
            user_id: session.user.id,
            message: responseWithDisclaimer,
            is_user_message: false,
            sources,
            conversation_id: chatConversationId,
            conversation_title: conversationTitle,
            comprehensive_mode: false,
            research_sources: sources,
            follow_up_questions: followUpQuestions
          });

        if (aiMessageError) throw aiMessageError;
      }

      setMessages(prev => [...prev, { 
        text: responseWithDisclaimer, 
        isUser: false,
        sources,
        conversationId: chatConversationId,
        conversationTitle,
        followUpQuestions
      }]);

    } catch (error) {
      console.error('Error in chat interaction:', error);
      toast({
        title: "Error",
        description: "Failed to get response from assistant",
        variant: "destructive",
      });
    } finally {
      setIsLoadingResponse(false);
    }
  }, []);

  useEffect(() => {
    // Mark hook as initialized after initial loading is complete
    if (!isLoading && !isInitialized) {
      setIsInitialized(true);
    }
  }, [isLoading]);

  return {
    messages,
    isLoadingResponse,
    loadingMessages,
    loadingMessageIndex,
    showWelcome,
    userInfo,
    lastUserQuestion,
    showRelatedQuestions,
    isGuestMode,
    guestId,
    startNewChat,
    handleLogout,
    loadChatHistory,
    handleSendMessage,
    handleGetDetailedAnswer,
    handleRewrite,
    isInitialized,
    isLoading,  // Export the isLoading state
  };
};
