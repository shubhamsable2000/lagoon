
import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface VoiceAgentConnectionProps {
  onMessage: (message: string) => void;
  onError: (error: string) => void;
  userName: string;
  isActive: boolean;
}

// Define the ref type for external access to component methods
export interface VoiceAgentRef {
  startListening: () => Promise<boolean>;
  stopListening: () => boolean;
  sendMessage: (message: string) => boolean;
  isListening: () => boolean;
  isProcessing: () => boolean;
}

const VoiceAgentConnection = forwardRef<VoiceAgentRef, VoiceAgentConnectionProps>(
  ({ onMessage, onError, userName, isActive }, ref) => {
    const [isConnecting, setIsConnecting] = useState(false);
    const webSocketRef = useRef<WebSocket | null>(null);
    const connectionAttempts = useRef(0);
    const maxConnectionAttempts = 3;
    const audioContextRef = useRef<AudioContext | null>(null);
    const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const currentTranscriptRef = useRef<string>("");
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [currentStream, setCurrentStream] = useState<MediaStream | null>(null);
    const sessionConfigSentRef = useRef<boolean>(false);
    const audioQueue = useRef<ArrayBuffer[]>([]);
    const isPlayingAudio = useRef<boolean>(false);

    useEffect(() => {
      console.log("VoiceAgentConnection: isActive changed to", isActive);
      if (isActive && !webSocketRef.current) {
        console.log("Initializing voice agent connection...");
        // Initialize audio context first
        if (!audioContextRef.current) {
          try {
            // Force sample rate to 24000 for better compatibility
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            audioContextRef.current = new AudioContext({ sampleRate: 24000 });
            console.log("Audio context initialized with sample rate:", audioContextRef.current.sampleRate);
          } catch (error) {
            console.error("Failed to initialize audio context:", error);
            onError("Could not initialize audio playback");
          }
        }
        initializeConnection();
      } else if (!isActive) {
        clean();
      }

      return () => {
        clean();
      };
    }, [isActive]);

    const clean = () => {
      console.log("Cleaning up voice agent connection");
      stopAudioProcessing();
      
      if (webSocketRef.current) {
        console.log("Closing WebSocket connection");
        webSocketRef.current.close();
        webSocketRef.current = null;
      }
      
      if (audioContextRef.current) {
        console.log("Closing audio context");
        audioContextRef.current.close().catch(console.error);
        audioContextRef.current = null;
      }
      
      connectionAttempts.current = 0;
      sessionConfigSentRef.current = false;
      setIsListening(false);
      setIsProcessing(false);
      
      // Clear audio queue
      audioQueue.current = [];
      isPlayingAudio.current = false;
    };

    const stopAudioProcessing = () => {
      if (audioSourceRef.current) {
        console.log("Disconnecting audio source");
        audioSourceRef.current.disconnect();
        audioSourceRef.current = null;
      }

      if (audioProcessorRef.current) {
        console.log("Disconnecting audio processor");
        audioProcessorRef.current.disconnect();
        audioProcessorRef.current = null;
      }

      if (currentStream) {
        console.log("Stopping audio tracks");
        currentStream.getTracks().forEach(track => track.stop());
        setCurrentStream(null);
      }
    };

    const initializeConnection = async () => {
      try {
        setIsConnecting(true);
        
        if (connectionAttempts.current >= maxConnectionAttempts) {
          throw new Error("Maximum connection attempts reached");
        }

        connectionAttempts.current++;

        console.log("Getting signed URL for Eleven Labs conversation");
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

        console.log('Connecting to Eleven Labs WebSocket with signed URL:', data.signedUrl);
        
        // Create new WebSocket connection
        const ws = new WebSocket(data.signedUrl);
        webSocketRef.current = ws;

        ws.onopen = () => {
          console.log('Eleven Labs WebSocket connection established');
          setIsConnecting(false);
          // Wait for session.created event before sending the configuration
        };

        ws.onmessage = (event) => {
          try {
            console.log('Received WebSocket message:', event.data);
            const message = JSON.parse(event.data);
            
            // Handle different message types
            if (message.type === "session.created") {
              console.log("Session created, sending configuration");
              sendSessionConfiguration(ws);
            } else if (message.type === "response.audio.delta") {
              // Handle streaming audio from Eleven Labs
              console.log("Received audio delta from Eleven Labs");
              if (message.delta) {
                playAudioChunk(message.delta);
              }
            } else if (message.type === "response.transcript.delta") {
              // Handle incremental transcript updates
              if (message.delta) {
                currentTranscriptRef.current += message.delta;
                onMessage(currentTranscriptRef.current);
              }
            } else if (message.type === "response.done") {
              // Handle completion of a response
              console.log("Response completed:", message);
              setIsProcessing(false);
            } else if (message.type === "agent_response") {
              if (message.agent_response_event?.agent_response) {
                console.log('Processing agent response:', message.agent_response_event.agent_response);
                onMessage(message.agent_response_event.agent_response);
              }
            } else if (message.type === "conversation_initiation_metadata") {
              console.log('Initial Eleven Labs message:', message);
            } else if (message.text) {
              console.log('Processing text message:', message.text);
              onMessage(message.text);
            } else if (message.answer) {
              console.log('Processing answer message:', message.answer);
              onMessage(message.answer);
            } else if (message.type === "error") {
              console.error("WebSocket error:", message);
              onError(message.message || "Unknown WebSocket error");
            }
          } catch (e) {
            console.error('Error processing WebSocket message:', e, 'Raw message:', event.data);
            onError(`Error processing message: ${e instanceof Error ? e.message : 'Unknown error'}`);
          }
        };

        ws.onerror = (event) => {
          console.error('WebSocket error:', event);
          onError('Connection error occurred');
          clean();
        };

        ws.onclose = (event) => {
          console.log('WebSocket connection closed:', event.code, event.reason);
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

    const sendSessionConfiguration = (ws: WebSocket) => {
      try {
        if (sessionConfigSentRef.current) {
          console.log("Session configuration already sent, skipping");
          return;
        }
        
        console.log("Sending session configuration");
        
        const sessionConfig = {
          type: "session.update",
          session: {
            modalities: ["text", "audio"],
            instructions: "You are Donna, an AI legal assistant who specializes in immigration law. You help clients with their immigration cases, answering their questions clearly and providing guidance. Speak naturally and warmly, but maintain professionalism. Your responses should be conversational but accurate.",
            voice: "Amber",
            input_audio_format: "pcm16",
            output_audio_format: "pcm16",
            input_audio_transcription: {
              model: "whisper-1"
            },
            turn_detection: {
              type: "server_vad",
              threshold: 0.5,
              prefix_padding_ms: 300,
              silence_duration_ms: 1000
            }
          }
        };
        
        ws.send(JSON.stringify(sessionConfig));
        sessionConfigSentRef.current = true;
        
        // Send initial greeting after configuration
        setTimeout(() => {
          if (ws.readyState === WebSocket.OPEN) {
            console.log("Sending initial greeting");
            sendTextMessage("Hello, I need assistance with my immigration case.");
          }
        }, 1000);
      } catch (error) {
        console.error("Error sending session configuration:", error);
        onError(`Failed to configure session: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };

    const encodeAudioForElevenLabs = (float32Array: Float32Array): string => {
      // Convert Float32Array to Int16Array for PCM format
      const int16Array = new Int16Array(float32Array.length);
      for (let i = 0; i < float32Array.length; i++) {
        const s = Math.max(-1, Math.min(1, float32Array[i]));
        int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }
      
      // Convert Int16Array to base64 string
      const uint8Array = new Uint8Array(int16Array.buffer);
      let binary = '';
      const chunkSize = 0x8000; // Split in chunks to avoid stack overflow
      
      for (let i = 0; i < uint8Array.length; i += chunkSize) {
        const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
        binary += String.fromCharCode.apply(null, Array.from(chunk));
      }
      
      return btoa(binary);
    };

    // Play the next audio chunk in the queue
    const playNextAudioChunk = async () => {
      if (audioQueue.current.length === 0) {
        isPlayingAudio.current = false;
        return;
      }
      
      if (!audioContextRef.current) {
        try {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          audioContextRef.current = new AudioContext({ sampleRate: 24000 });
          console.log("Audio context created for playback with sample rate:", audioContextRef.current.sampleRate);
        } catch (error) {
          console.error("Failed to create audio context for playback:", error);
          isPlayingAudio.current = false;
          return;
        }
      }
      
      isPlayingAudio.current = true;
      const nextBuffer = audioQueue.current.shift();
      
      try {
        // Decode the audio
        const audioBuffer = await audioContextRef.current.decodeAudioData(nextBuffer!);
        
        // Create source and play
        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        
        source.onended = () => {
          console.log("Audio chunk playback completed, playing next chunk");
          playNextAudioChunk();
        };
        
        console.log("Starting audio chunk playback");
        source.start(0);
      } catch (error) {
        console.error("Error playing audio chunk:", error);
        // Continue with next chunk even if this one failed
        playNextAudioChunk();
      }
    };
    
    const playAudioChunk = async (base64Audio: string) => {
      try {
        if (!base64Audio) {
          console.warn("Received empty audio data");
          return;
        }
        
        console.log("Processing audio chunk, length:", base64Audio.length);
        
        // Convert base64 to binary
        const binaryString = atob(base64Audio);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        // Create WAV file from PCM data - THIS IS CRITICAL FOR AUDIO PLAYBACK
        const wavBuffer = createWavFromPCM(bytes);
        
        // Add to queue
        audioQueue.current.push(wavBuffer);
        console.log("Added audio to queue, current queue length:", audioQueue.current.length);
        
        // Start playback if not already playing
        if (!isPlayingAudio.current) {
          console.log("Starting audio queue playback");
          playNextAudioChunk();
        }
      } catch (error) {
        console.error("Error processing audio chunk:", error);
      }
    };

    const createWavFromPCM = (pcmData: Uint8Array): ArrayBuffer => {
      console.log("Creating WAV from PCM data of length:", pcmData.length);
      
      // Parameters for WAV file - ensure proper format
      const numChannels = 1;
      const sampleRate = 24000;
      const bitsPerSample = 16;
      
      // Calculate sizes
      const blockAlign = numChannels * (bitsPerSample / 8);
      const byteRate = sampleRate * blockAlign;
      const headerLength = 44;
      const dataLength = pcmData.length;
      const totalLength = headerLength + dataLength;
      
      // Create the buffer and view for writing
      const buffer = new ArrayBuffer(totalLength);
      const view = new DataView(buffer);
      
      // Helper function to write strings to the buffer
      const writeString = (view: DataView, offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i));
        }
      };
      
      // Write WAV header - CRUCIAL FOR BROWSER PLAYBACK
      // 1. RIFF chunk descriptor
      writeString(view, 0, 'RIFF'); // ChunkID
      view.setUint32(4, 36 + dataLength, true); // ChunkSize - use true for little-endian
      writeString(view, 8, 'WAVE'); // Format
      
      // 2. "fmt " sub-chunk
      writeString(view, 12, 'fmt '); // Subchunk1ID
      view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
      view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
      view.setUint16(22, numChannels, true); // NumChannels
      view.setUint32(24, sampleRate, true); // SampleRate
      view.setUint32(28, byteRate, true); // ByteRate
      view.setUint16(32, blockAlign, true); // BlockAlign
      view.setUint16(34, bitsPerSample, true); // BitsPerSample
      
      // 3. "data" sub-chunk
      writeString(view, 36, 'data'); // Subchunk2ID
      view.setUint32(40, dataLength, true); // Subchunk2Size
      
      // Copy PCM data
      const pcmDataView = new Uint8Array(buffer, headerLength);
      pcmDataView.set(pcmData);
      
      console.log("WAV creation complete, total size:", totalLength);
      return buffer;
    };

    // Start recording audio and sending it to Eleven Labs
    const startVoiceRecording = async () => {
      if (!webSocketRef.current || webSocketRef.current.readyState !== WebSocket.OPEN) {
        onError("WebSocket not connected");
        return false;
      }
      
      try {
        setIsListening(true);
        currentTranscriptRef.current = "";
        
        // Initialize audio context if not already initialized
        if (!audioContextRef.current) {
          const AudioContext = window.AudioContext || window.webkitAudioContext;
          audioContextRef.current = new AudioContext({ sampleRate: 24000 });
          console.log("Created audio context for recording, sample rate:", audioContextRef.current.sampleRate);
        }
        
        // Resume audio context if suspended (browser autoplay policy)
        if (audioContextRef.current.state === 'suspended') {
          console.log("Resuming suspended audio context");
          await audioContextRef.current.resume();
        }
        
        // Get microphone access with explicit sample rate
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            sampleRate: { ideal: 24000 },
            channelCount: { ideal: 1 },
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
        
        console.log("Microphone access granted, creating audio processing nodes");
        setCurrentStream(stream);
        
        // Create source and processor nodes
        audioSourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
        audioProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
        
        // Set up processor to handle audio data
        audioProcessorRef.current.onaudioprocess = (e) => {
          if (isListening && webSocketRef.current && webSocketRef.current.readyState === WebSocket.OPEN) {
            const inputData = e.inputBuffer.getChannelData(0);
            const audioData = encodeAudioForElevenLabs(inputData);
            
            webSocketRef.current.send(JSON.stringify({
              type: "input_audio_buffer.append",
              audio: audioData
            }));
          }
        };
        
        // Connect the audio nodes
        audioSourceRef.current.connect(audioProcessorRef.current);
        audioProcessorRef.current.connect(audioContextRef.current.destination);
        
        // Notify that we're listening
        onMessage("Listening...");
        console.log("Voice recording started successfully");
        
        return true;
      } catch (error) {
        console.error("Error starting voice recording:", error);
        setIsListening(false);
        onError(`Could not start recording: ${error instanceof Error ? error.message : "Unknown error"}`);
        return false;
      }
    };

    // Stop recording and wait for a response
    const stopVoiceRecording = () => {
      if (!webSocketRef.current || webSocketRef.current.readyState !== WebSocket.OPEN) {
        return false;
      }
      
      try {
        setIsListening(false);
        setIsProcessing(true);
        
        // Stop the audio processing
        stopAudioProcessing();
        
        // Signal to create a response
        webSocketRef.current.send(JSON.stringify({
          type: "response.create"
        }));
        
        onMessage("Processing...");
        console.log("Voice recording stopped, waiting for response");
        
        return true;
      } catch (error) {
        console.error("Error stopping voice recording:", error);
        setIsProcessing(false);
        onError(`Error stopping recording: ${error instanceof Error ? error.message : "Unknown error"}`);
        return false;
      }
    };

    // Helper function to manually send a text message to the agent
    const sendTextMessage = (message: string) => {
      if (!webSocketRef.current || webSocketRef.current.readyState !== WebSocket.OPEN) {
        console.error("Cannot send message - WebSocket not open");
        return false;
      }
      
      try {
        console.log("Sending text message to voice agent:", message);
        setIsProcessing(true);
        
        // First create a conversation item
        webSocketRef.current.send(JSON.stringify({
          type: "conversation.item.create",
          item: {
            type: "message",
            role: "user",
            content: [
              {
                type: "input_text",
                text: message
              }
            ]
          }
        }));
        
        // Then request a response
        webSocketRef.current.send(JSON.stringify({
          type: "response.create"
        }));
        
        return true;
      } catch (error) {
        console.error("Error sending text message:", error);
        setIsProcessing(false);
        return false;
      }
    };

    // Periodically check connection and send a ping if needed
    useEffect(() => {
      if (!isActive) return;
      
      const pingInterval = setInterval(() => {
        if (webSocketRef.current && webSocketRef.current.readyState === WebSocket.OPEN && !isListening && !isProcessing) {
          console.log("Sending ping to keep connection alive");
          sendTextMessage("Are you still there?");
        }
      }, 180000); // Every 3 minutes
      
      return () => clearInterval(pingInterval);
    }, [isActive, isListening, isProcessing]);

    // Expose methods for external components to use
    useImperativeHandle(
      ref,
      () => ({
        startListening: startVoiceRecording,
        stopListening: stopVoiceRecording,
        sendMessage: sendTextMessage,
        isListening: () => isListening,
        isProcessing: () => isProcessing
      }),
      [isListening, isProcessing]
    );

    return null; // This is a non-visual component
  }
);

export default VoiceAgentConnection;
