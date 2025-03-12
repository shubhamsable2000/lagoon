
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { supabase } from "@/integrations/supabase/client";

export class AudioRecorder {
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private activeState: boolean = false;

  constructor(private onAudioData: (audioData: Float32Array) => void) {}

  async start() {
    try {
      if (this.isActive()) {
        console.log('Audio recorder is already active, stopping first');
        this.stop();
      }
      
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
      
      this.activeState = true;
      
      console.log('Audio recorder started successfully with sample rate:', 
        this.audioContext.sampleRate);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      this.activeState = false;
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
      this.audioContext.close().catch(err => {
        console.error('Error closing audio context:', err);
      });
      this.audioContext = null;
    }
    this.activeState = false;
    console.log('Audio recorder stopped');
  }
  
  isActive(): boolean {
    return this.activeState;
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

// A simplified version of conversation handling
class SimpleVoiceConversation {
  private isSpeaking = false;
  private onIsSpeakingChange: (isSpeaking: boolean) => void;
  private onTranscriptChange: (transcript: string) => void;
  private onConnectedChange: (isConnected: boolean) => void;
  private isConnected = false;
  private voiceInput = true;
  private audioPlayer: HTMLAudioElement | null = null;
  private currentTranscript = '';
  private voiceId: string;
  private audioInitialized = false;
  private audioContext: AudioContext | null = null;
  
  constructor(
    onIsSpeakingChange: (isSpeaking: boolean) => void,
    onTranscriptChange: (transcript: string) => void,
    onConnectedChange: (isConnected: boolean) => void,
    voiceId?: string
  ) {
    this.onIsSpeakingChange = onIsSpeakingChange;
    this.onTranscriptChange = onTranscriptChange;
    this.onConnectedChange = onConnectedChange;
    this.voiceId = voiceId || 'EXAVITQu4vr4xnSDxMaL'; // Default voice ID
    this.createAudioPlayer();
    console.log("SimpleVoiceConversation initialized with voice ID:", this.voiceId);
  }
  
  private createAudioPlayer() {
    try {
      this.audioPlayer = new Audio();
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Set up event handlers
      this.audioPlayer.onplay = () => {
        console.log('Audio playback started');
        this.isSpeaking = true;
        this.onIsSpeakingChange(true);
      };
      
      this.audioPlayer.onended = () => {
        console.log('Audio playback ended');
        this.isSpeaking = false;
        this.onIsSpeakingChange(false);
      };
      
      this.audioPlayer.onerror = (e) => {
        console.error('Audio playback error:', e);
        this.isSpeaking = false;
        this.onIsSpeakingChange(false);
        
        // Fixed type error here: Use proper type checking
        if (e && typeof e === 'object' && 'target' in e) {
          const errorMessage = (e.target as HTMLAudioElement).error?.message || 'Unknown error';
          toast.error(`Audio playback error: ${errorMessage}`);
        } else {
          toast.error(`Audio playback error: Unknown error`);
        }
      };
      
      this.audioInitialized = true;
    } catch (error) {
      console.error('Error creating audio player:', error);
      toast.error('Error initializing audio system');
    }
  }
  
  async connect() {
    try {
      console.log('Connecting to voice service with voice ID:', this.voiceId);
      
      // Ensure audio player is created
      if (!this.audioInitialized) {
        this.createAudioPlayer();
      }
      
      // Initialize the audio context with a user gesture
      if (this.audioContext && this.audioContext.state === 'suspended') {
        console.log('Resuming audio context');
        await this.audioContext.resume();
      }
      
      // Create and play a short silent audio buffer to unlock audio context
      if (this.audioContext) {
        const silentBuffer = this.audioContext.createBuffer(1, 1, 22050);
        const source = this.audioContext.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(this.audioContext.destination);
        source.start();
        console.log('Played silent audio to unlock audio context');
      }
      
      // Set as connected - we don't have a persistent connection in the simplified version
      this.isConnected = true;
      this.onConnectedChange(true);
      
      // Delay the success toast to avoid UI clutter
      setTimeout(() => {
        toast.success('Voice service ready');
      }, 500);
      
      return true;
    } catch (error) {
      console.error('Failed to connect to voice service:', error);
      toast.error('Could not connect to voice service');
      this.isConnected = false;
      this.onConnectedChange(false);
      return false;
    }
  }
  
  disconnect() {
    if (this.audioPlayer) {
      this.audioPlayer.pause();
      this.audioPlayer.src = '';
    }
    
    this.isConnected = false;
    this.onConnectedChange(false);
  }
  
  setVoiceId(voiceId: string) {
    if (!voiceId) return;
    this.voiceId = voiceId;
    console.log('Voice ID set to:', voiceId);
  }
  
  async sendTextMessage(text: string) {
    if (!text || text.trim() === '') return;
    
    try {
      console.log('Processing text:', text, 'with voice ID:', this.voiceId);
      
      // Try direct elevenlabs-url for better speech quality
      try {
        console.log('Calling elevenlabs-url directly with voice ID:', this.voiceId);
        
        const directTtsResponse = await supabase.functions.invoke('elevenlabs-url', {
          method: 'POST',
          body: { 
            voice_id: this.voiceId,
            text: text
          }
        });
        
        if (directTtsResponse.error) {
          console.error('Error from elevenlabs-url:', directTtsResponse.error);
          throw new Error(directTtsResponse.error.message || 'Error getting TTS');
        }
        
        if (directTtsResponse.data?.audio_data) {
          console.log('Received audio from elevenlabs-url, length:', directTtsResponse.data.audio_data.length);
          const audioSrc = `data:audio/mpeg;base64,${directTtsResponse.data.audio_data}`;
          
          if (this.audioPlayer) {
            console.log('Setting audio source...');
            this.audioPlayer.src = audioSrc;
            
            // Try to resume the audio context if it's suspended
            if (this.audioContext && this.audioContext.state === 'suspended') {
              console.log('Resuming audio context before playback');
              await this.audioContext.resume();
            }
            
            console.log('Attempting audio playback with multiple retries...');
            const maxRetries = 3;
            let attempt = 0;
            
            const attemptPlayback = async () => {
              if (attempt >= maxRetries) {
                console.error('Max playback retries reached');
                return;
              }
              
              attempt++;
              console.log(`Playback attempt ${attempt} of ${maxRetries}`);
              
              try {
                if (this.audioPlayer) {
                  // Load the audio before attempting to play
                  this.audioPlayer.load();
                  
                  // Wait a moment after loading
                  await new Promise(resolve => setTimeout(resolve, 300 * attempt));
                  
                  await this.audioPlayer.play();
                  console.log('Audio playback started successfully');
                }
              } catch (playError) {
                console.error(`Playback attempt ${attempt} failed:`, playError);
                if (attempt < maxRetries) {
                  console.log(`Retrying playback in ${500 * attempt}ms...`);
                  setTimeout(attemptPlayback, 500 * attempt);
                } else {
                  // Add user interaction instruction on last failure
                  toast.error('Audio blocked. Please interact with the page (click anywhere) and try again.');
                }
              }
            };
            
            // Start playback attempts
            attemptPlayback();
          } else {
            console.error('Audio player is null');
            throw new Error('Audio player not initialized');
          }
          
          // Set transcript
          this.currentTranscript = text;
          this.onTranscriptChange(this.currentTranscript);
          
          return; // Exit early if direct TTS worked
        }
      } catch (directTtsError) {
        console.error('Error with direct TTS:', directTtsError);
        throw directTtsError;
      }
    } catch (error) {
      console.error('Error sending text message:', error);
      toast.error('Failed to process message: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  }
  
  setVoiceInput(enabled: boolean) {
    this.voiceInput = enabled;
  }
  
  getVoiceInputStatus(): boolean {
    return this.voiceInput;
  }
}

export const useVoiceChat = (voiceId?: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceInputEnabled, setVoiceInputEnabled] = useState(true);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [currentVoiceId, setCurrentVoiceId] = useState(voiceId || 'EXAVITQu4vr4xnSDxMaL');
  const conversationRef = useRef<SimpleVoiceConversation | null>(null);
  const initialized = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize audio context only once
  useEffect(() => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        console.log('Audio context initialized');
      } catch (error) {
        console.error('Error initializing audio context:', error);
      }
    }
    
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(err => {
          console.error('Error closing audio context:', err);
        });
        audioContextRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Prevent multiple initializations when component remounts
    if (!initialized.current) {
      console.log("useVoiceChat initialized with voice ID:", currentVoiceId);
      // Create the conversation instance
      conversationRef.current = new SimpleVoiceConversation(
        (speaking) => setIsSpeaking(speaking),
        (text) => setTranscript(text),
        (connected) => setIsConnected(connected),
        currentVoiceId
      );
      initialized.current = true;
      
      // Try to unlock audio context on mount with a user gesture simulation
      const unlockAudio = async () => {
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          try {
            await audioContextRef.current.resume();
            console.log('Audio context resumed on mount');
            
            // Create silent buffer to "warm up" audio system
            const silentBuffer = audioContextRef.current.createBuffer(1, 1, 22050);
            const source = audioContextRef.current.createBufferSource();
            source.buffer = silentBuffer;
            source.connect(audioContextRef.current.destination);
            source.start();
            console.log('Played silent audio to unlock audio context');
          } catch (err) {
            console.error('Error unlocking audio context:', err);
          }
        }
      };
      
      unlockAudio();
    }
    
    return () => {
      conversationRef.current?.disconnect();
      initialized.current = false;
    };
  }, [currentVoiceId]);
  
  // Add event listener for user interactions to unlock audio
  useEffect(() => {
    const unlockAudioWithInteraction = async () => {
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        try {
          await audioContextRef.current.resume();
          console.log('Audio context resumed after user interaction');
        } catch (err) {
          console.error('Error resuming audio context with interaction:', err);
        }
      }
    };
    
    const interactionEvents = ['click', 'touchstart', 'keydown'];
    
    interactionEvents.forEach(event => {
      document.addEventListener(event, unlockAudioWithInteraction, { once: true });
    });
    
    return () => {
      interactionEvents.forEach(event => {
        document.removeEventListener(event, unlockAudioWithInteraction);
      });
    };
  }, []);

  const connect = async () => {
    setConnectionAttempts(prev => prev + 1);
    console.log('Attempting connection, attempt #', connectionAttempts + 1);
    
    // Try to resume audio context before connecting
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      try {
        await audioContextRef.current.resume();
        console.log('Audio context resumed before connection');
      } catch (err) {
        console.error('Error resuming audio context before connection:', err);
      }
    }
    
    try {
      const result = await conversationRef.current?.connect();
      return result;
    } catch (error) {
      console.error("Error connecting:", error);
      return false;
    }
  };

  const disconnect = () => {
    conversationRef.current?.disconnect();
    setTranscript('');
    setConnectionAttempts(0);
  };
  
  const sendTextMessage = (text: string) => {
    if (!text || text.trim() === '') return;
    
    if (!isConnected && connectionAttempts < 3) {
      // If not connected, try to connect first
      console.log('Not connected, connecting first before sending message');
      connect().then((success) => {
        if (success) {
          // Immediately send the message after connection
          console.log('Connection attempt finished, now sending message');
          conversationRef.current?.sendTextMessage(text);
        }
      });
    } else {
      console.log('Sending text message directly with voice ID:', currentVoiceId);
      conversationRef.current?.sendTextMessage(text);
    }
  };
  
  const toggleVoiceInput = (enabled: boolean) => {
    if (conversationRef.current) {
      conversationRef.current.setVoiceInput(enabled);
      setVoiceInputEnabled(enabled);
    }
  };

  const updateVoiceId = useCallback((newVoiceId: string) => {
    if (!newVoiceId) return;
    console.log('Updating voice ID to:', newVoiceId);
    setCurrentVoiceId(newVoiceId);
    if (conversationRef.current) {
      conversationRef.current.setVoiceId(newVoiceId);
    }
  }, []);

  return {
    connect,
    disconnect,
    sendTextMessage,
    toggleVoiceInput,
    updateVoiceId,
    isConnected,
    isSpeaking,
    transcript,
    voiceInputEnabled,
    currentVoiceId
  };
};
