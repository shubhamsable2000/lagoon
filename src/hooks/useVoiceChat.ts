
import { useConversation } from '@11labs/react';
import { useState } from 'react';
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

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs');
      toast.success('Connected to voice chat');
    },
    onDisconnect: () => {
      console.log('Disconnected from ElevenLabs');
      setIsProcessing(false);
      toast.info('Voice chat ended');
    },
    onMessage: (message: ConversationMessage) => {
      console.log('Message received:', message);
      // Access the message property instead of type/content
      if (message.message.toLowerCase().includes('error')) {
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
      const conversationId = await conversation.startSession({
        agentId: ELEVENLABS_AGENT_ID,
      });
      console.log('Started conversation with ID:', conversationId);
    } catch (error) {
      console.error('Error starting voice chat:', error);
      toast.error('Failed to start voice chat. Please try again.');
      setIsProcessing(false);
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
    isSpeaking: conversation.isSpeaking
  };
};
