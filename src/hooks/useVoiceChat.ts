
import { useState, useRef, useEffect } from 'react';
import { toast } from 'sonner';

export class AudioRecorder {
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;

  constructor(private onAudioData: (audioData: Float32Array) => void) {}

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 24000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      this.audioContext = new AudioContext({
        sampleRate: 24000,
      });
      
      this.source = this.audioContext.createMediaStreamSource(this.stream);
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);
      
      this.processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        this.onAudioData(new Float32Array(inputData));
      };
      
      this.source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      throw error;
    }
  }

  stop() {
    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const encodeAudioForAPI = (float32Array: Float32Array): string => {
  const int16Array = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  
  const uint8Array = new Uint8Array(int16Array.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  
  for (let i = 0; i < uint8Array.length; i += chunkSize) {
    const chunk = uint8Array.subarray(i, Math.min(i + chunkSize, uint8Array.length));
    binary += String.fromCharCode.apply(null, Array.from(chunk));
  }
  
  return btoa(binary);
};

// A class to manage the ElevenLabs conversation
class ElevenLabsConversation {
  private ws: WebSocket | null = null;
  private recorderRef: AudioRecorder | null = null;
  private isConnected = false;
  private isSpeaking = false;
  private onIsSpeakingChange: (isSpeaking: boolean) => void;
  private onTranscriptChange: (transcript: string) => void;
  private onConnectedChange: (isConnected: boolean) => void;
  private reconnectTimeoutRef: number | null = null;
  private transcriptBuffer = '';
  private voiceInput = true; // Track if voice input is enabled
  
  constructor(
    onIsSpeakingChange: (isSpeaking: boolean) => void,
    onTranscriptChange: (transcript: string) => void,
    onConnectedChange: (isConnected: boolean) => void
  ) {
    this.onIsSpeakingChange = onIsSpeakingChange;
    this.onTranscriptChange = onTranscriptChange;
    this.onConnectedChange = onConnectedChange;
  }
  
  async connect() {
    try {
      // Get signed connection URL from Supabase edge function
      const response = await fetch('https://brpbznbsynumringaeik.functions.supabase.co/elevenlabs-url', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const error = await response.text();
        console.error('Failed to get signed URL:', error);
        toast.error('Failed to connect to voice service');
        return;
      }
      
      const { url } = await response.json();
      
      if (!url) {
        console.error('No URL returned from server');
        toast.error('Failed to connect to voice service');
        return;
      }
      
      console.log('Connecting to ElevenLabs:', url);
      
      // Connect to ElevenLabs WebSocket
      this.ws = new WebSocket(url);
      
      this.ws.onopen = () => {
        console.log('Connected to ElevenLabs');
        this.isConnected = true;
        this.onConnectedChange(true);
        toast.success('Connected to Donna');
        
        // Start the microphone if voice input is enabled
        if (this.voiceInput) {
          this.startRecording();
        }
      };
      
      this.ws.onclose = (event) => {
        console.log('ElevenLabs connection closed:', event.code, event.reason);
        this.isConnected = false;
        this.onConnectedChange(false);
        this.stopRecording();
        
        // Attempt to reconnect
        if (this.reconnectTimeoutRef) {
          clearTimeout(this.reconnectTimeoutRef);
        }
        
        this.reconnectTimeoutRef = window.setTimeout(() => {
          console.log('Attempting to reconnect...');
          this.connect();
        }, 3000);
      };
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast.error('Connection error. Trying to reconnect...');
      };
      
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('Received message:', data);
          
          // Handle speech events
          if (data.audio && !this.isSpeaking) {
            this.isSpeaking = true;
            this.onIsSpeakingChange(true);
          }
          
          if (data.type === 'speech_started') {
            this.isSpeaking = true;
            this.onIsSpeakingChange(true);
          }
          
          if (data.type === 'speech_stopped') {
            this.isSpeaking = false;
            this.onIsSpeakingChange(false);
          }
          
          // Handle transcript updates
          if (data.text) {
            this.transcriptBuffer = data.text;
            this.onTranscriptChange(this.transcriptBuffer);
          }
          
          if (data.type === 'transcript' && data.transcript) {
            this.transcriptBuffer = data.transcript;
            this.onTranscriptChange(this.transcriptBuffer);
          }
          
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
    } catch (error) {
      console.error('Error connecting to ElevenLabs:', error);
      toast.error('Failed to connect to voice service');
    }
  }
  
  disconnect() {
    if (this.reconnectTimeoutRef) {
      clearTimeout(this.reconnectTimeoutRef);
      this.reconnectTimeoutRef = null;
    }
    
    this.stopRecording();
    
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.isConnected = false;
    this.onConnectedChange(false);
  }
  
  private startRecording() {
    try {
      this.recorderRef = new AudioRecorder((audioData) => {
        if (this.ws?.readyState === WebSocket.OPEN) {
          const encodedAudio = encodeAudioForAPI(audioData);
          this.ws.send(JSON.stringify({
            audio: encodedAudio
          }));
        }
      });
      
      this.recorderRef.start();
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Failed to start microphone. Please check permissions.');
    }
  }
  
  private stopRecording() {
    if (this.recorderRef) {
      this.recorderRef.stop();
      this.recorderRef = null;
    }
  }
  
  sendTextMessage(text: string) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('Sending text message to ElevenLabs:', text);
      this.ws.send(JSON.stringify({
        text: text
      }));
    } else {
      console.error('Cannot send message - WebSocket not open');
      toast.error('Not connected to voice service');
    }
  }
  
  // Enable or disable voice input
  setVoiceInput(enabled: boolean) {
    this.voiceInput = enabled;
    
    if (enabled && this.isConnected && !this.recorderRef) {
      this.startRecording();
    } else if (!enabled && this.recorderRef) {
      this.stopRecording();
    }
  }
  
  // Get current voice input status
  getVoiceInputStatus(): boolean {
    return this.voiceInput;
  }
}

export const useVoiceChat = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceInputEnabled, setVoiceInputEnabled] = useState(true);
  const conversationRef = useRef<ElevenLabsConversation | null>(null);

  useEffect(() => {
    // Create the conversation instance
    conversationRef.current = new ElevenLabsConversation(
      (speaking) => setIsSpeaking(speaking),
      (text) => setTranscript(text),
      (connected) => setIsConnected(connected)
    );
    
    return () => {
      conversationRef.current?.disconnect();
    };
  }, []);

  const connect = async () => {
    await conversationRef.current?.connect();
  };

  const disconnect = () => {
    conversationRef.current?.disconnect();
    setTranscript('');
  };
  
  const sendTextMessage = (text: string) => {
    conversationRef.current?.sendTextMessage(text);
  };
  
  const toggleVoiceInput = (enabled: boolean) => {
    if (conversationRef.current) {
      conversationRef.current.setVoiceInput(enabled);
      setVoiceInputEnabled(enabled);
    }
  };

  return {
    connect,
    disconnect,
    sendTextMessage,
    toggleVoiceInput,
    isConnected,
    isSpeaking,
    transcript,
    voiceInputEnabled
  };
};
