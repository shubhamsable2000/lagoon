
import { useConversation } from '@11labs/react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

// Define a type for the message structure based on the actual API response
interface ConversationMessage {
  message: string;
  source: string;
}

// Define your ElevenLabs agent IDs
// In production, this should be set as an environment variable
// NOTE: These agent IDs need to be replaced with valid ones
const ELEVENLABS_AGENT_IDS = [
  "TeziOZNiL5JEKwRY4Ftb", 
  "pqLXGOgvcN3fp86F6e60", 
  "hIKoCvSS7goQSAhCRF5K"  
];

export const useVoiceChat = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [currentAgentIndex, setCurrentAgentIndex] = useState(0);
  const maxRetries = useRef(5); 
  const [isConnecting, setIsConnecting] = useState(false);
  const [manualDisconnect, setManualDisconnect] = useState(false);
  const [connectionError, setConnectionError] = useState<Error | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  
  // Track if component is mounted to avoid state updates after unmount
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
      // Clear any pending timeouts on unmount
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  // Get the current agent ID based on the rotation strategy
  const getCurrentAgentId = useCallback(() => {
    return ELEVENLABS_AGENT_IDS[currentAgentIndex % ELEVENLABS_AGENT_IDS.length];
  }, [currentAgentIndex]);

  // Enhanced conversation hook with better error handling
  const conversation = useConversation({
    onConnect: () => {
      if (!isMounted.current) return;
      
      console.log('Connected to ElevenLabs');
      toast.success('Connected to voice chat');
      setIsConnecting(false);
      // Reset connection attempts on successful connection
      setConnectionAttempts(0);
      setCurrentAgentIndex(0);
      setConnectionError(null);
    },
    onDisconnect: (event) => {
      if (!isMounted.current) return;
      
      console.log('Disconnected from ElevenLabs', event);
      setIsProcessing(false);
      setIsConnecting(false);
      
      // Check if the disconnect was due to the agent not existing
      if (event && event.reason && event.reason.includes("agent you are trying to reach does not exist")) {
        const errorMsg = `Agent ID ${getCurrentAgentId()} not found`;
        console.error(errorMsg);
        setConnectionError(new Error(errorMsg));
        
        // Try the next agent if we haven't exhausted all retries
        if (connectionAttempts < maxRetries.current && !manualDisconnect) {
          const newAttemptCount = connectionAttempts + 1;
          setConnectionAttempts(newAttemptCount);
          setCurrentAgentIndex(prevIndex => (prevIndex + 1) % ELEVENLABS_AGENT_IDS.length);
          
          toast.error(`Agent not found. Trying next agent...`);
        }
      } else if (!manualDisconnect) {
        toast.info('Voice chat ended');
      }
      setManualDisconnect(false);
    },
    onMessage: (message: ConversationMessage) => {
      if (!isMounted.current) return;
      
      console.log('Message received:', message);
      // Check if the message contains error text
      if (message.message && message.message.toLowerCase().includes('error')) {
        toast.error('Voice chat error: ' + message.message);
      }
    },
    onError: (error) => {
      if (!isMounted.current) return;
      
      console.error('ElevenLabs error:', error);
      // Fix: Check if error is an Error object before using instanceof
      const errorObject = typeof error === 'object' && error !== null 
        ? error 
        : new Error(String(error));
        
      // Check if the error is a CloseEvent with information about invalid agent ID
      if (typeof error === 'object' && error !== null && 'reason' in error) {
        const closeEvent = error as { reason?: string };
        if (closeEvent.reason && closeEvent.reason.includes("agent you are trying to reach does not exist")) {
          errorObject.message = `Agent ID ${getCurrentAgentId()} not found. Please update your agent IDs.`;
        }
      }
      
      setConnectionError(errorObject);
      toast.error('Voice chat error. Please try again.');
      setIsProcessing(false);
      setIsConnecting(false);
    }
  });

  // Auto-reconnect if connection fails
  useEffect(() => {
    if (!isMounted.current || !isConnecting || connectionAttempts === 0 || connectionAttempts >= maxRetries.current || manualDisconnect) {
      return;
    }
    
    // Clear any existing timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    console.log(`Automatic reconnection attempt ${connectionAttempts} with agent ID: ${getCurrentAgentId()}`);
    
    // Exponential backoff for retries: 1s, 2s, 4s, 8s...
    const backoffTime = Math.min(1000 * Math.pow(2, connectionAttempts - 1), 8000);
    
    reconnectTimeoutRef.current = window.setTimeout(() => {
      if (!isMounted.current) return;
      
      // Try the next agent in the rotation
      setCurrentAgentIndex(prevIndex => (prevIndex + 1) % ELEVENLABS_AGENT_IDS.length);
      startVoiceChat();
    }, backoffTime);
    
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [connectionAttempts, isConnecting, getCurrentAgentId, manualDisconnect]);

  const startVoiceChat = async () => {
    if (!isMounted.current) return;
    
    if (isProcessing && !isConnecting) {
      console.log('Voice chat is already processing');
      return;
    }

    try {
      setIsProcessing(true);
      setIsConnecting(true);
      setConnectionError(null);
      
      const agentId = getCurrentAgentId();
      console.log('Starting voice chat with agent ID:', agentId);
      
      // Make sure we have a valid agent ID
      if (!agentId) {
        throw new Error('Missing ElevenLabs Agent ID');
      }
      
      // Add a small timeout before attempting connection to allow UI to update
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Use a timeout to detect connection issues
      const connectionTimeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Connection timeout")), 10000);
      });
      
      // Start session with timeout
      const conversationIdPromise = conversation.startSession({
        agentId: agentId,
      });
      
      // Race the connection against a timeout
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
      // Fix: Create a proper Error object regardless of the error type
      const errorObject = error instanceof Error ? error : new Error(String(error));
      
      // Check if the error is a CloseEvent with information about invalid agent ID
      if (typeof error === 'object' && error !== null && 'reason' in error) {
        const closeEvent = error as { reason?: string };
        if (closeEvent.reason && closeEvent.reason.includes("agent you are trying to reach does not exist")) {
          errorObject.message = `Agent ID ${getCurrentAgentId()} not found. Please use valid agent IDs.`;
          toast.error(`Invalid agent ID: ${getCurrentAgentId()}`);
        }
      }
      
      setConnectionError(errorObject);
      
      // Increment the retry counter
      const newAttemptCount = connectionAttempts + 1;
      setConnectionAttempts(newAttemptCount);
      
      // If we still have retries left, the useEffect will handle reconnection
      if (newAttemptCount >= maxRetries.current) {
        toast.error('Failed to start voice chat after multiple attempts. Please update your ElevenLabs agent IDs.');
        setIsProcessing(false);
        setIsConnecting(false);
      } else {
        // Try the next agent immediately
        setCurrentAgentIndex(prevIndex => (prevIndex + 1) % ELEVENLABS_AGENT_IDS.length);
        toast.error(`Connection attempt ${newAttemptCount} failed. Trying with a different agent...`);
      }
      
      throw errorObject; // Propagate error to handle it in the component
    }
  };

  const stopVoiceChat = async () => {
    if (!isMounted.current) return;
    
    try {
      setManualDisconnect(true);
      setIsConnecting(false);
      
      // Clear any pending reconnect attempts
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      await conversation.endSession();
      
      // Reset connection state
      setConnectionAttempts(0);
      setConnectionError(null);
    } catch (error) {
      console.error('Error stopping voice chat:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const setVolume = async (volume: number) => {
    if (!isMounted.current) return;
    
    try {
      await conversation.setVolume({ volume });
    } catch (error) {
      console.error('Error setting volume:', error);
    }
  };

  // If the component unmounts, make sure to stop the voice chat
  useEffect(() => {
    return () => {
      if (isProcessing) {
        conversation.endSession().catch(error => {
          console.error('Error ending session on unmount:', error);
        });
      }
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [isProcessing]);

  return {
    startVoiceChat,
    stopVoiceChat,
    setVolume,
    isProcessing,
    isConnecting,
    status: conversation.status,
    isSpeaking: conversation.isSpeaking,
    connectionAttempts,
    connectionError
  };
};
