
import { useConversation } from '@11labs/react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

interface ConversationMessage {
  message: string;
  source: string;
}

// Use the provided agent ID
const ELEVENLABS_AGENT_ID = "d5UMj6LTqg17Fjybvunm";

export const useVoiceChat = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<Error | null>(null);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Enhanced conversation hook with better error handling
  const conversation = useConversation({
    onConnect: () => {
      if (!isMounted.current) return;
      
      console.log('Connected to ElevenLabs');
      toast.success('Connected to voice chat');
      setIsConnecting(false);
      setConnectionError(null);
      setConnectionAttempts(0);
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
      
      if (typeof error === 'object' && error !== null && 'reason' in error) {
        const closeEvent = error as { reason?: string };
        if (closeEvent.reason?.includes("agent you are trying to reach does not exist")) {
          errorObject.message = 'Invalid agent ID. Please check your ElevenLabs configuration.';
        }
      }
      
      setConnectionError(errorObject);
      toast.error('Voice chat error. Please try again.');
      setIsProcessing(false);
      setIsConnecting(false);
      
      // Increment connection attempts
      setConnectionAttempts(prev => prev + 1);
    }
  });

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
      
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const connectionTimeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Connection timeout")), 10000);
      });
      
      const conversationIdPromise = conversation.startSession({
        agentId: ELEVENLABS_AGENT_ID,
      });
      
      const conversationId = await Promise.race([
        conversationIdPromise,
        connectionTimeoutPromise
      ]) as string;
      
      console.log('Started conversation with ID:', conversationId);
      setIsConnecting(false);
      return conversationId;
    } catch (error) {
      if (!isMounted.current) return;
      
      console.error('Error starting voice chat:', error);
      const errorObject = error instanceof Error ? error : new Error(String(error));
      
      if (typeof error === 'object' && error !== null && 'reason' in error) {
        const closeEvent = error as { reason?: string };
        if (closeEvent.reason?.includes("agent you are trying to reach does not exist")) {
          errorObject.message = 'Invalid agent ID. Please check your ElevenLabs configuration.';
          toast.error('Invalid agent ID configuration');
        }
      }
      
      setConnectionError(errorObject);
      setIsProcessing(false);
      setIsConnecting(false);
      
      // Increment connection attempts
      setConnectionAttempts(prev => prev + 1);
      
      throw errorObject;
    }
  }, [conversation, isConnecting, isProcessing]);

  const stopVoiceChat = useCallback(async () => {
    if (!isMounted.current) return;
    
    try {
      setIsConnecting(false);
      await conversation.endSession();
      setConnectionError(null);
    } catch (error) {
      console.error('Error stopping voice chat:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [conversation]);

  const setVolume = useCallback(async (volume: number) => {
    if (!isMounted.current) return;
    
    try {
      await conversation.setVolume({ volume });
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  }, [conversation]);

  return {
    startVoiceChat,
    stopVoiceChat,
    setVolume,
    isProcessing,
    isConnecting,
    status: conversation.status,
    isSpeaking: conversation.isSpeaking,
    connectionError,
    connectionAttempts  // Ensure connectionAttempts is explicitly included in the return object
  };
};
