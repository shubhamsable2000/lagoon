
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { supabase } from "@/integrations/supabase/client";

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
    this.audioPlayer = new Audio();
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
  }
  
  async connect() {
    try {
      console.log('Connecting to voice service with voice ID:', this.voiceId);
      
      // Set as connected - we don't have a persistent connection in the simplified version
      this.isConnected = true;
      this.onConnectedChange(true);
      toast.success('Voice service ready');
      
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
    
    if (!this.isConnected) {
      await this.connect();
    }
    
    try {
      console.log('Processing text:', text, 'with voice ID:', this.voiceId);
      
      // Try direct elevenlabs-url first for better speech quality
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
            console.log('Setting audio source and playing...');
            this.audioPlayer.src = audioSrc;
            // Test if audio data is valid
            const testAudio = new Audio(audioSrc);
            testAudio.preload = 'metadata';
            
            testAudio.onloadedmetadata = async () => {
              console.log('Audio metadata loaded, duration:', testAudio.duration);
              if (testAudio.duration > 0) {
                try {
                  await this.audioPlayer?.play();
                  console.log('Audio playback started successfully');
                } catch (e) {
                  console.error('Error starting audio playback:', e);
                  toast.error('Could not play audio response. Please check your audio settings.');
                }
              } else {
                console.error('Invalid audio: duration is 0');
                toast.error('Received invalid audio data (duration 0)');
              }
            };
            
            testAudio.onerror = (e) => {
              console.error('Error loading test audio:', e);
              toast.error('Failed to load audio data. Please try again.');
            };
          } else {
            console.error('Audio player is null');
          }
          
          // Set transcript to the original text
          this.currentTranscript = text;
          this.onTranscriptChange(this.currentTranscript);
          
          return; // Exit early if direct TTS worked
        } else {
          console.error('No audio_data in elevenlabs-url response:', directTtsResponse.data);
          throw new Error('No audio data received from ElevenLabs');
        }
      } catch (directTtsError) {
        console.error('Error with direct TTS, falling back to voice-chat:', directTtsError);
        // Continue to voice-chat fallback
      }
      
      // Fallback: Use voice-chat edge function
      console.log('Falling back to voice-chat with voice ID:', this.voiceId);
      const response = await supabase.functions.invoke('voice-chat', {
        method: 'POST',
        body: { 
          text,
          voice_id: this.voiceId 
        }
      });
      
      if (response.error) {
        console.error('Error from voice-chat:', response.error);
        throw new Error(response.error.message || 'Error processing text');
      }
      
      if (response.data?.audio) {
        console.log('Received audio response from voice-chat');
        
        // Play the audio
        const audioData = response.data.audio;
        const audioSrc = `data:audio/mp3;base64,${audioData}`;
        
        if (this.audioPlayer) {
          this.audioPlayer.src = audioSrc;
          try {
            await this.audioPlayer.play();
            console.log('Audio playback started');
          } catch (e) {
            console.error('Error playing audio:', e);
            toast.error('Could not play audio response. Please check your audio settings.');
          }
        }
        
        // Set transcript if available
        if (response.data.answer) {
          this.currentTranscript = response.data.answer;
          this.onTranscriptChange(this.currentTranscript);
        }
      } else {
        console.error('No audio from voice-chat response:', response.data);
        throw new Error('No audio data received from voice-chat');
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

  useEffect(() => {
    console.log("useVoiceChat initialized with voice ID:", currentVoiceId);
    // Create the conversation instance
    conversationRef.current = new SimpleVoiceConversation(
      (speaking) => setIsSpeaking(speaking),
      (text) => setTranscript(text),
      (connected) => setIsConnected(connected),
      currentVoiceId
    );
    
    return () => {
      conversationRef.current?.disconnect();
    };
  }, [currentVoiceId]);

  const connect = async () => {
    setConnectionAttempts(prev => prev + 1);
    console.log('Attempting connection, attempt #', connectionAttempts + 1);
    return await conversationRef.current?.connect();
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
          // Small delay to ensure connection is established
          setTimeout(() => {
            console.log('Connection attempt finished, now sending message');
            conversationRef.current?.sendTextMessage(text);
          }, 1000);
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
