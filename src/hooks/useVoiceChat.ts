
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
      this.isSpeaking = true;
      this.onIsSpeakingChange(true);
    };
    this.audioPlayer.onended = () => {
      this.isSpeaking = false;
      this.onIsSpeakingChange(false);
    };
    this.audioPlayer.onerror = (e) => {
      console.error('Audio playback error:', e);
      this.isSpeaking = false;
      this.onIsSpeakingChange(false);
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
      
      // Use voice-chat edge function to process the text
      const response = await supabase.functions.invoke('voice-chat', {
        method: 'POST',
        body: { 
          text,
          voice_id: this.voiceId 
        }
      });
      
      if (response.error) {
        throw new Error(response.error.message || 'Error processing text');
      }
      
      if (response.data?.audio) {
        console.log('Received audio response');
        
        // Play the audio
        const audioData = response.data.audio;
        const audioSrc = `data:audio/mp3;base64,${audioData}`;
        
        if (this.audioPlayer) {
          this.audioPlayer.src = audioSrc;
          await this.audioPlayer.play().catch(e => {
            console.error('Error playing audio:', e);
            toast.error('Could not play audio response. Please check your audio settings.');
          });
        }
        
        // Set transcript if available
        if (response.data.answer) {
          this.currentTranscript = response.data.answer;
          this.onTranscriptChange(this.currentTranscript);
        }
      } else {
        console.log('No audio from voice-chat, trying elevenlabs-url directly with voice ID:', this.voiceId);
        // If we got text but no audio, try the elevenlabs-url function directly
        try {
          const ttsResponse = await supabase.functions.invoke('elevenlabs-url', {
            method: 'POST',
            body: { 
              voice_id: this.voiceId,
              text: text
            }
          });
          
          if (ttsResponse.error) {
            throw new Error(ttsResponse.error.message || 'Error getting TTS');
          }
          
          if (ttsResponse.data?.audio_data) {
            console.log('Received audio from elevenlabs-url');
            const audioSrc = `data:audio/mpeg;base64,${ttsResponse.data.audio_data}`;
            
            if (this.audioPlayer) {
              this.audioPlayer.src = audioSrc;
              await this.audioPlayer.play().catch(e => {
                console.error('Error playing audio from elevenlabs:', e);
                toast.error('Could not play audio response from ElevenLabs. Please check your audio settings.');
              });
            }
          } else {
            console.error('No audio data in elevenlabs-url response:', ttsResponse.data);
          }
        } catch (ttsError) {
          console.error('Error with direct TTS:', ttsError);
          toast.error('Failed to generate speech. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error sending text message:', error);
      toast.error('Failed to process message');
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
    console.log("useVoiceChat initialized with voice ID:", voiceId || "default");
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
