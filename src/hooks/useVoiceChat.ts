
import { useConversation } from '@11labs/react';
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';

// Define a type for the message structure based on the actual API response
interface ConversationMessage {
  message: string;
  source: string;
}

// Define your ElevenLabs agent ID
// In production, this should be set as an environment variable
const ELEVENLABS_AGENT_ID = "TeziOZNiL5JEKwRY4Ftb";

// Alternative agent IDs to try if the main one fails
const FALLBACK_AGENT_IDS = [
  "pqLXGOgvcN3fp86F6e60", // Alternative agent
  "hIKoCvSS7goQSAhCRF5K"  // Another alternative
];

export const useVoiceChat = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [currentAgentIndex, setCurrentAgentIndex] = useState(0);
  const maxRetries = useRef(3);
  const [isConnecting, setIsConnecting] = useState(false);

  // Get the current agent ID based on attempts
  const getCurrentAgentId = () => {
    if (connectionAttempts === 0) {
      return ELEVENLABS_AGENT_ID;
    } else if (currentAgentIndex < FALLBACK_AGENT_IDS.length) {
      return FALLBACK_AGENT_IDS[currentAgentIndex];
    } else {
      return ELEVENLABS_AGENT_ID; // Fallback to original if all else fails
    }
  };

  const conversation = useConversation({
    onConnect: () => {
      console.log('Connected to ElevenLabs');
      toast.success('Connected to voice chat');
      setIsConnecting(false);
      // Reset connection attempts on successful connection
      setConnectionAttempts(0);
      setCurrentAgentIndex(0);
    },
    onDisconnect: () => {
      console.log('Disconnected from ElevenLabs');
      setIsProcessing(false);
      setIsConnecting(false);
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
      setIsConnecting(false);
    }
  });

  // Auto-reconnect if connection fails
  useEffect(() => {
    let reconnectTimeout: number | undefined;
    
    if (isConnecting && connectionAttempts > 0 && connectionAttempts < maxRetries.current) {
      console.log(`Automatic reconnection attempt ${connectionAttempts} with agent ID: ${getCurrentAgentId()}`);
      reconnectTimeout = window.setTimeout(() => {
        startVoiceChat();
      }, 2000);
    }
    
    return () => {
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
    };
  }, [connectionAttempts, isConnecting]);

  const startVoiceChat = async () => {
    if (isProcessing && !isConnecting) {
      console.log('Voice chat is already processing');
      return;
    }

    try {
      setIsProcessing(true);
      setIsConnecting(true);
      
      const agentId = getCurrentAgentId();
      console.log('Starting voice chat with agent ID:', agentId);
      
      // Make sure we have a valid agent ID
      if (!agentId) {
        throw new Error('Missing ElevenLabs Agent ID');
      }
      
      const conversationId = await conversation.startSession({
        agentId: agentId,
      });
      
      console.log('Started conversation with ID:', conversationId);
      setIsConnecting(false);
      return conversationId;
    } catch (error) {
      console.error('Error starting voice chat:', error);
      
      // Try the next agent if available
      if (currentAgentIndex < FALLBACK_AGENT_IDS.length - 1) {
        setCurrentAgentIndex(prevIndex => prevIndex + 1);
      } else {
        setCurrentAgentIndex(0);
      }
      
      // Increment the retry counter
      const newAttemptCount = connectionAttempts + 1;
      setConnectionAttempts(newAttemptCount);
      
      // If we still have retries left, the useEffect will handle reconnection
      if (newAttemptCount >= maxRetries.current) {
        toast.error('Failed to start voice chat after multiple attempts. Please try again later.');
        setIsProcessing(false);
        setIsConnecting(false);
      } else {
        toast.error(`Connection attempt ${newAttemptCount} failed. Trying with a different agent...`);
      }
      
      throw error; // Propagate error to handle it in the component
    }
  };

  const stopVoiceChat = async () => {
    try {
      setIsConnecting(false);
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
    isConnecting,
    status: conversation.status,
    isSpeaking: conversation.isSpeaking,
    connectionAttempts
  };
};
