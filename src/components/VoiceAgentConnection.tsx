
import React, { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface VoiceAgentConnectionProps {
  onMessage: (message: string) => void;
  onError: (error: string) => void;
  userName: string;
  isActive: boolean;
}

const VoiceAgentConnection: React.FC<VoiceAgentConnectionProps> = ({
  onMessage,
  onError,
  userName,
  isActive
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const webSocketRef = useRef<WebSocket | null>(null);
  const connectionAttempts = useRef(0);
  const maxConnectionAttempts = 3;

  useEffect(() => {
    if (isActive && !webSocketRef.current) {
      initializeConnection();
    }

    return () => {
      clean();
    };
  }, [isActive]);

  const clean = () => {
    if (webSocketRef.current) {
      console.log("Cleaning up WebSocket connection");
      webSocketRef.current.close();
      webSocketRef.current = null;
    }
    connectionAttempts.current = 0;
  };

  const initializeConnection = async () => {
    try {
      setIsConnecting(true);
      
      if (connectionAttempts.current >= maxConnectionAttempts) {
        throw new Error("Maximum connection attempts reached");
      }

      connectionAttempts.current++;

      const { data, error } = await supabase.functions.invoke('voice-chat', {
        body: { startConversation: true }
      });

      if (error) {
        console.error('Error getting signed URL:', error);
        throw error;
      }

      if (!data?.signedUrl) {
        throw new Error('No signed URL received');
      }

      console.log('Connecting to WebSocket with signed URL');
      const ws = new WebSocket(data.signedUrl);
      webSocketRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connection established');
        setIsConnecting(false);
        
        // Send initial configuration
        ws.send(JSON.stringify({
          type: "session_created",
          languageCode: "en",
          audioConfig: {
            bitrate: 16000,
            sampleRate: 16000
          },
          userInfo: {
            username: userName || "Guest"
          }
        }));
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          console.log('Received WebSocket message:', message);
          
          if (message.text) {
            onMessage(message.text);
          }
        } catch (e) {
          console.error('Error parsing WebSocket message:', e);
        }
      };

      ws.onerror = (event) => {
        console.error('WebSocket error:', event);
        onError('Connection error occurred');
        clean();
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed');
        if (isActive) {
          console.log('Attempting to reconnect...');
          setTimeout(initializeConnection, 2000);
        }
      };

    } catch (error) {
      console.error('Error initializing voice agent:', error);
      setIsConnecting(false);
      onError(error instanceof Error ? error.message : 'Failed to initialize voice agent');
      
      if (connectionAttempts.current < maxConnectionAttempts) {
        console.log('Retrying connection...');
        setTimeout(initializeConnection, 2000);
      } else {
        toast.error('Failed to connect to voice agent after multiple attempts');
      }
    }
  };

  return null; // This is a non-visual component
};

export default VoiceAgentConnection;
