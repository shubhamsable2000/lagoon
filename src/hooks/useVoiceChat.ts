
import { useConversation } from '@11labs/react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ConversationMessage {
  message: string;
  source: string;
}

const ELEVENLABS_AGENT_ID = "d5UMj6LTqg17Fjybvunm";
const DONNA_INTRO = "Hi, I'm Donna, your AI immigration assistant. How can I help you today?";

export const useVoiceChat = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<Error | null>(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<{text: string, role: 'user' | 'assistant'}[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isMounted = useRef(true);

  // Create audio element for playback
  useEffect(() => {
    audioRef.current = new Audio();
    
    return () => {
      isMounted.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Initialize conversation from ElevenLabs
  const conversation = useConversation({
    onConnect: () => {
      if (!isMounted.current) return;
      
      console.log('Connected to ElevenLabs');
      toast.success('Connected to voice chat');
      setIsConnecting(false);
      setConnectionError(null);
      setConnectionAttempts(0);

      // Play Donna's introduction through OpenAI TTS
      setTimeout(() => {
        if (isMounted.current) {
          playIntroduction();
        }
      }, 1000);
    },
    onDisconnect: (event) => {
      if (!isMounted.current) return;
      
      console.log('Disconnected from ElevenLabs', event);
      setIsProcessing(false);
      setIsConnecting(false);
      
      if (event?.reason?.includes("agent you are trying to reach does not exist")) {
        const errorMsg = 'Invalid agent ID. Please check your ElevenLabs configuration.';
        console.error(errorMsg);
        setConnectionError(new Error(errorMsg));
        toast.error(errorMsg);
      } else {
        toast.info('Voice chat ended');
      }
    },
    onMessage: (message: ConversationMessage) => {
      if (!isMounted.current) return;
      
      console.log('Message received:', message);
      if (message.message?.toLowerCase().includes('error')) {
        toast.error('Voice chat error: ' + message.message);
      }
    },
    onError: (error: unknown) => {
      if (!isMounted.current) return;
      
      console.error('ElevenLabs error:', error);
      const errorObject = error instanceof Error ? error : new Error(String(error));
      setConnectionError(errorObject);
      toast.error('Voice chat error. Please try again.');
      setIsProcessing(false);
      setIsConnecting(false);
      setConnectionAttempts(prev => prev + 1);
    }
  });

  // Play Donna's introduction using OpenAI TTS
  const playIntroduction = async () => {
    try {
      setIsSpeaking(true);
      toast.info("Donna: " + DONNA_INTRO);
      
      const response = await supabase.functions.invoke('voice-chat', {
        body: { text: DONNA_INTRO },
      });

      if (response.error) throw response.error;

      // Play the audio
      if (audioRef.current) {
        console.log("Playing Donna's introduction");
        audioRef.current.src = `data:audio/mp3;base64,${response.data.audio}`;
        audioRef.current.onended = () => {
          console.log("Introduction playback ended");
          setIsSpeaking(false);
        };
        
        try {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(e => {
              console.error('Audio playback error:', e);
              setIsSpeaking(false);
              toast.error('Failed to play audio. Please check your audio settings.');
            });
          }
        } catch (playError) {
          console.error('Play error:', playError);
          setIsSpeaking(false);
        }
      } else {
        console.error('Audio element not initialized');
        setIsSpeaking(false);
      }
      
      // Add message to conversation history
      setMessages(prev => [...prev, { text: DONNA_INTRO, role: 'assistant' }]);
      
    } catch (error) {
      console.error('Error playing introduction:', error);
      setIsSpeaking(false);
      toast.error('Failed to play introduction');
    }
  };

  // Process user speech and get AI response
  const processUserSpeech = async (audioData: string) => {
    try {
      setIsSpeaking(true);
      
      const response = await supabase.functions.invoke('voice-chat', {
        body: { audio: audioData },
      });

      if (response.error) throw response.error;
      
      // Add user message to history
      setMessages(prev => [...prev, { text: response.data.text, role: 'user' }]);
      
      // Add AI response to history
      setMessages(prev => [...prev, { text: response.data.answer, role: 'assistant' }]);
      
      // Play the audio response
      if (audioRef.current) {
        console.log("Playing AI response");
        audioRef.current.src = `data:audio/mp3;base64,${response.data.audio}`;
        audioRef.current.onended = () => {
          console.log("AI response playback ended");
          setIsSpeaking(false);
        };
        
        try {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(e => {
              console.error('Audio playback error:', e);
              setIsSpeaking(false);
            });
          }
        } catch (playError) {
          console.error('Play error:', playError);
          setIsSpeaking(false);
        }
      } else {
        console.error('Audio element not initialized');
        setIsSpeaking(false);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error processing speech:', error);
      setIsSpeaking(false);
      throw error;
    }
  };

  // Send text message and get spoken response
  const sendTextMessage = async (text: string) => {
    try {
      setIsSpeaking(true);
      
      // Add user message to history
      setMessages(prev => [...prev, { text, role: 'user' }]);
      
      const response = await supabase.functions.invoke('voice-chat', {
        body: { text },
      });

      if (response.error) throw response.error;
      
      // Add AI response to history
      if (response.data.answer) {
        setMessages(prev => [...prev, { text: response.data.answer, role: 'assistant' }]);
      }
      
      // Play the audio response
      if (audioRef.current) {
        console.log("Playing AI response to text message");
        audioRef.current.src = `data:audio/mp3;base64,${response.data.audio}`;
        audioRef.current.onended = () => {
          console.log("Text message response playback ended");
          setIsSpeaking(false);
        };
        
        try {
          const playPromise = audioRef.current.play();
          if (playPromise !== undefined) {
            playPromise.catch(e => {
              console.error('Audio playback error:', e);
              setIsSpeaking(false);
            });
          }
        } catch (playError) {
          console.error('Play error:', playError);
          setIsSpeaking(false);
        }
      } else {
        console.error('Audio element not initialized');
        setIsSpeaking(false);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error sending text message:', error);
      setIsSpeaking(false);
      throw error;
    }
  };

  const startVoiceChat = useCallback(async () => {
    if (!isMounted.current) return;
    
    if (isProcessing && !isConnecting) {
      console.log('Voice chat is already processing');
      return;
    }

    try {
      setIsProcessing(true);
      setIsConnecting(true);
      setConnectionError(null);
      
      console.log('Starting voice chat with agent ID:', ELEVENLABS_AGENT_ID);
      
      if (!ELEVENLABS_AGENT_ID) {
        throw new Error('Missing ElevenLabs Agent ID');
      }
      
      const conversationId = await conversation.startSession({
        agentId: ELEVENLABS_AGENT_ID,
      });
      
      console.log('Started conversation with ID:', conversationId);
      return conversationId;
    } catch (error) {
      if (!isMounted.current) return;
      
      console.error('Error starting voice chat:', error);
      const errorObject = error instanceof Error ? error : new Error(String(error));
      setConnectionError(errorObject);
      setIsProcessing(false);
      setIsConnecting(false);
      setConnectionAttempts(prev => prev + 1);
      
      // Attempt to use OpenAI TTS directly if ElevenLabs fails
      playIntroduction();
      
      throw errorObject;
    }
  }, [conversation, isConnecting, isProcessing]);

  const stopVoiceChat = useCallback(async () => {
    if (!isMounted.current) return;
    
    try {
      setIsConnecting(false);
      
      // Stop any playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      
      await conversation.endSession();
      setConnectionError(null);
      setIsSpeaking(false);
    } catch (error) {
      console.error('Error stopping voice chat:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [conversation]);

  const setVolume = useCallback(async (volume: number) => {
    if (!isMounted.current) return;
    
    try {
      // Set volume for audio element
      if (audioRef.current) {
        audioRef.current.volume = volume;
      }
      
      // Also set volume for ElevenLabs
      await conversation.setVolume({ volume });
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  }, [conversation]);

  return {
    startVoiceChat,
    stopVoiceChat,
    setVolume,
    processUserSpeech,
    sendTextMessage,
    isProcessing,
    isConnecting,
    isSpeaking,
    status: conversation.status,
    connectionError,
    connectionAttempts,
    messages
  };
};
