
import { useConversation } from '@11labs/react';
import { useState, useRef } from 'react';
import { toast } from 'sonner';

// Define a type for the message structure based on the actual API response
interface ConversationMessage {
  message: string;
  source: string;
}

// Define your ElevenLabs agent ID
// In production, this should be set as an environment variable
const ELEVENLABS_AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID || "TeziOZNiL5JEKwRY4Ftb";

export const useVoiceChat = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const maxRetries = useRef(3);

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs');
      toast.success('Connected to voice chat');
      // Reset connection attempts on successful connection
      setConnectionAttempts(0);
    },
    onDisconnect: () => {
      console.log('Disconnected from ElevenLabs');
      setIsProcessing(false);
      toast.info('Voice chat ended');
    },
    onMessage: (message: ConversationMessage) => {
      console.log('Message received:', message);
      // Check if the message contains error text
      if (message.message && message.message.toLowerCase().includes('error')) {
        toast.error('Voice chat error: ' + message.message);
      }
    },
    onError: (error) => {
      console.error('ElevenLabs error:', error);
      toast.error('Voice chat error. Please try again.');
      setIsProcessing(false);
    }
  });

  const startVoiceChat = async () => {
    if (isProcessing) {
      console.log('Voice chat is already processing');
      return;
    }

    try {
      setIsProcessing(true);
      console.log('Starting voice chat with agent ID:', ELEVENLABS_AGENT_ID);
      
      // Make sure we have a valid agent ID
      if (!ELEVENLABS_AGENT_ID) {
        throw new Error('Missing ElevenLabs Agent ID');
      }
      
      const conversationId = await conversation.startSession({
        agentId: ELEVENLABS_AGENT_ID,
      });
      
      console.log('Started conversation with ID:', conversationId);
      return conversationId;
    } catch (error) {
      console.error('Error starting voice chat:', error);
      
      // Increment the retry counter
      const newAttemptCount = connectionAttempts + 1;
      setConnectionAttempts(newAttemptCount);
      
      // If we still have retries left, try again
      if (newAttemptCount < maxRetries.current) {
        toast.error(`Connection attempt ${newAttemptCount} failed. Trying again...`);
        setIsProcessing(false);
        // Wait a second before retrying
        setTimeout(() => {
          startVoiceChat();
        }, 1000);
      } else {
        toast.error('Failed to start voice chat after multiple attempts. Please try again later.');
        setIsProcessing(false);
      }
      
      throw error; // Propagate error to handle it in the component
    }
  };

  const stopVoiceChat = async () => {
    try {
      await conversation.endSession();
    } catch (error) {
      console.error('Error stopping voice chat:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const setVolume = async (volume: number) => {
    try {
      await conversation.setVolume({ volume });
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  };

  return {
    startVoiceChat,
    stopVoiceChat,
    setVolume,
    isProcessing,
    status: conversation.status,
    isSpeaking: conversation.isSpeaking,
    connectionAttempts
  };
};
