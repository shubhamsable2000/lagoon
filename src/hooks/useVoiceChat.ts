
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
const ELEVENLABS_AGENT_IDS = [
  "TeziOZNiL5JEKwRY4Ftb",
  "pqLXGOgvcN3fp86F6e60", 
  "hIKoCvSS7goQSAhCRF5K"  
];

export const useVoiceChat = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [currentAgentIndex, setCurrentAgentIndex] = useState(0);
  const maxRetries = useRef(5); // Increased from 3 to 5
  const [isConnecting, setIsConnecting] = useState(false);
  const [manualDisconnect, setManualDisconnect] = useState(false);

  // Get the current agent ID based on the rotation strategy
  const getCurrentAgentId = () => {
    return ELEVENLABS_AGENT_IDS[currentAgentIndex % ELEVENLABS_AGENT_IDS.length];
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
      if (!manualDisconnect) {
        toast.info('Voice chat ended');
      }
      setManualDisconnect(false);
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
      
      // Exponential backoff for retries: 1s, 2s, 4s, 8s...
      const backoffTime = Math.min(1000 * Math.pow(2, connectionAttempts - 1), 8000);
      
      reconnectTimeout = window.setTimeout(() => {
        // Try the next agent in the rotation
        setCurrentAgentIndex(prevIndex => (prevIndex + 1) % ELEVENLABS_AGENT_IDS.length);
        startVoiceChat();
      }, backoffTime);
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
      
      // Increment the retry counter
      const newAttemptCount = connectionAttempts + 1;
      setConnectionAttempts(newAttemptCount);
      
      // If we still have retries left, the useEffect will handle reconnection
      if (newAttemptCount >= maxRetries.current) {
        toast.error('Failed to start voice chat after multiple attempts. Please try again later.');
        setIsProcessing(false);
        setIsConnecting(false);
      } else {
        // Try the next agent immediately
        setCurrentAgentIndex(prevIndex => (prevIndex + 1) % ELEVENLABS_AGENT_IDS.length);
        toast.error(`Connection attempt ${newAttemptCount} failed. Trying with a different agent...`);
      }
      
      throw error; // Propagate error to handle it in the component
    }
  };

  const stopVoiceChat = async () => {
    try {
      setManualDisconnect(true);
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
