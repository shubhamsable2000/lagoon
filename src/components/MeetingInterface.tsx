
import React, { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, MoreVertical, Share, MessageSquare, Users, VolumeX, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatInput } from "@/components/ChatInput";
import { supabase } from "@/integrations/supabase/client";

interface MeetingInterfaceProps {
  stream: MediaStream | null;
  userName: string;
  onEndCall: () => void;
  micOn: boolean;
  cameraOn: boolean;
  toggleMic: () => void;
  toggleCamera: () => void;
}

const MeetingInterface = ({
  stream,
  userName,
  onEndCall,
  micOn,
  cameraOn,
  toggleMic,
  toggleCamera,
}: MeetingInterfaceProps) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [localVideoRef, setLocalVideoRef] = useState<HTMLVideoElement | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [donnaMessages, setDonnaMessages] = useState<{text: string, isUser: boolean}[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [elevenLabsEnabled, setElevenLabsEnabled] = useState(false);
  const [elevenLabsWebSocket, setElevenLabsWebSocket] = useState<WebSocket | null>(null);
  const [elevenLabsConnecting, setElevenLabsConnecting] = useState(false);
  const [elevenLabsAgentId, setElevenLabsAgentId] = useState<string>("sWXa6D2xZKJmplRCZUjm");
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const currentTranscriptRef = useRef<string>("");
  
  useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

  useEffect(() => {
    const audioElement = new Audio();
    audioElement.onplay = () => setAudioPlaying(true);
    audioElement.onended = () => setAudioPlaying(false);
    audioElement.onerror = (e) => {
      console.error("Audio error:", e);
      setAudioPlaying(false);
      toast.error("Error playing audio response");
    };
    audioElementRef.current = audioElement;

    initializeElevenLabsConnection();

    return () => {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      
      if (elevenLabsWebSocket) {
        elevenLabsWebSocket.close();
      }

      if (audioSourceRef.current) {
        audioSourceRef.current.disconnect();
        audioSourceRef.current = null;
      }
      
      if (audioProcessorRef.current) {
        audioProcessorRef.current.disconnect();
        audioProcessorRef.current = null;
      }
      
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  const initializeElevenLabsConnection = async () => {
    try {
      setElevenLabsConnecting(true);
      console.log("Initializing Eleven Labs connection...");
      const { data, error } = await supabase.functions.invoke("voice-chat", {
        body: { startConversation: true }
      });
      
      if (error) {
        console.error("Supabase function error:", error);
        throw error;
      }
      
      if (data?.signedUrl) {
        console.log("Received signed URL and agent ID:", data);
        setElevenLabsAgentId(data.agentId);
        connectToElevenLabs(data.signedUrl);
      } else {
        console.error("No signed URL received from Eleven Labs");
        throw new Error("No signed URL received from Eleven Labs");
      }
    } catch (error) {
      console.error("Error initializing Eleven Labs:", error);
      toast.error("Could not connect to Eleven Labs. Falling back to standard voice chat.");
      setElevenLabsEnabled(false);
    } finally {
      setElevenLabsConnecting(false);
    }
  };

  const connectToElevenLabs = (signedUrl: string) => {
    try {
      console.log("Connecting to Eleven Labs WebSocket:", signedUrl);
      const ws = new WebSocket(signedUrl);
      
      ws.onopen = () => {
        console.log("Eleven Labs WebSocket connected");
        setElevenLabsEnabled(true);
        setElevenLabsWebSocket(ws);
        
        // Let's wait for the session.created event before sending the configuration
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            console.log("Initial Eleven Labs message:", data);
            
            if (data.type === "session.created") {
              console.log("Session created, sending configuration");
              // Now send the session configuration
              const sessionConfig = {
                type: "session.update",
                session: {
                  modalities: ["text", "audio"],
                  instructions: "You are Donna, an AI legal assistant who specializes in immigration law. You help clients with their immigration cases, answering their questions clearly and providing guidance. Speak naturally and warmly, but maintain professionalism.",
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
              
              console.log("Sending session config:", sessionConfig);
              ws.send(JSON.stringify(sessionConfig));
              
              toast.success("Connected to Eleven Labs for enhanced voice chat");
              
              // Update the onmessage handler for subsequent messages
              setupWebSocketMessageHandler(ws);
              
              // Send initial message after a short delay
              setTimeout(() => {
                if (ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({
                    type: "conversation.item.create",
                    item: {
                      type: "message",
                      role: "user",
                      content: [
                        {
                          type: "input_text",
                          text: "Hello, I'd like some help with my immigration case."
                        }
                      ]
                    }
                  }));
                  
                  ws.send(JSON.stringify({
                    type: "response.create"
                  }));
                  
                  setDonnaMessages(prev => [...prev, { 
                    text: "Hello, I'd like some help with my immigration case.", 
                    isUser: true 
                  }]);
                  setDonnaMessages(prev => [...prev, { text: "Speaking...", isUser: false }]);
                }
              }, 1000);
            }
          } catch (error) {
            console.error("Error in initial onmessage handler:", error);
          }
        };
      };
      
      ws.onerror = (event) => {
        console.error("Eleven Labs WebSocket error:", event);
        setElevenLabsEnabled(false);
        toast.error("Error with Eleven Labs connection. Falling back to standard voice chat.");
      };
      
      ws.onclose = (event) => {
        console.log("Eleven Labs WebSocket closed:", event.code, event.reason);
        setElevenLabsEnabled(false);
      };
    } catch (error) {
      console.error("Error connecting to Eleven Labs:", error);
      setElevenLabsEnabled(false);
      toast.error("Failed to connect to Eleven Labs. Using standard voice chat.");
    }
  };

  const setupWebSocketMessageHandler = (ws: WebSocket) => {
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("Eleven Labs message:", data);
        
        if (data.type === "response.audio.delta") {
          if (data.delta) {
            playAudioChunk(data.delta);
          }
        } else if (data.type === "response.transcript.delta") {
          if (data.delta) {
            updateTranscript(data.delta);
          }
        } else if (data.type === "agent_response") {
          console.log("Received agent response:", data.agent_response_event?.agent_response);
          if (data.agent_response_event?.agent_response) {
            currentTranscriptRef.current = data.agent_response_event.agent_response;
            
            // Update the "Speaking..." message or add a new message
            const speakingIndex = donnaMessages.findIndex(msg => msg.text === "Speaking..." && !msg.isUser);
            
            if (speakingIndex >= 0) {
              setDonnaMessages(prev => {
                const updated = [...prev];
                updated[speakingIndex] = { 
                  text: data.agent_response_event.agent_response, 
                  isUser: false 
                };
                return updated;
              });
            } else {
              setDonnaMessages(prev => [
                ...prev, 
                { text: data.agent_response_event.agent_response, isUser: false }
              ]);
            }
          }
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error, event.data);
      }
    };
  };

  const updateTranscript = (delta: string) => {
    currentTranscriptRef.current += delta;
    
    const lastMessageIndex = donnaMessages.findIndex(msg => !msg.isUser && msg.text === "Speaking...");
    
    if (lastMessageIndex >= 0) {
      const updatedMessages = [...donnaMessages];
      updatedMessages[lastMessageIndex] = {
        ...updatedMessages[lastMessageIndex],
        text: currentTranscriptRef.current
      };
      setDonnaMessages(updatedMessages);
    } else {
      setDonnaMessages(prev => [
        ...prev, 
        { text: currentTranscriptRef.current, isUser: false }
      ]);
    }
  };

  const playAudioChunk = async (base64Audio: string) => {
    if (!audioElementRef.current) {
      console.error("Audio element ref is null");
      return;
    }
    
    try {
      console.log("Playing audio chunk of length:", base64Audio.length);
      setAudioPlaying(true);
      
      // Convert base64 to binary
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Create WAV file from PCM data
      const wavBuffer = createWavFromPCM(bytes);
      const blob = new Blob([wavBuffer], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      
      console.log("Setting up audio element with URL:", url);
      
      // Clean up previous audio if still playing
      if (audioElementRef.current.src) {
        try {
          audioElementRef.current.pause();
          const oldUrl = audioElementRef.current.src;
          if (oldUrl.startsWith('blob:')) {
            URL.revokeObjectURL(oldUrl);
          }
        } catch (e) {
          console.warn("Error cleaning up previous audio:", e);
        }
      }
      
      // Set up and play the new audio
      audioElementRef.current.src = url;
      const playPromise = audioElementRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            console.log("Audio playing successfully");
          })
          .catch(error => {
            console.error("Error playing audio:", error);
            setAudioPlaying(false);
            // Try to auto-recover
            setTimeout(() => {
              if (audioElementRef.current) {
                audioElementRef.current.play().catch(e => {
                  console.error("Retry failed:", e);
                });
              }
            }, 100);
          });
      }
      
      audioElementRef.current.onended = () => {
        console.log("Audio chunk finished playing");
        URL.revokeObjectURL(url);
        setAudioPlaying(false);
      };
    } catch (error) {
      console.error("Error playing audio chunk:", error);
      setAudioPlaying(false);
    }
  };

  const createWavFromPCM = (pcmData: Uint8Array): ArrayBuffer => {
    console.log("Creating WAV from PCM data of length:", pcmData.length);
    
    // Parameters for WAV file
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
    
    // Write WAV header
    // 1. RIFF chunk descriptor
    writeString(view, 0, 'RIFF'); // ChunkID
    view.setUint32(4, 36 + dataLength, true); // ChunkSize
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
    
    return buffer;
  };

  const startVoiceRecording = async () => {
    try {
      if (!micOn) {
        toast.error("Please turn on your microphone first");
        return;
      }
      
      setIsListening(true);
      
      if (elevenLabsEnabled && elevenLabsWebSocket && elevenLabsWebSocket.readyState === WebSocket.OPEN) {
        currentTranscriptRef.current = "";
        setDonnaMessages(prev => [...prev, { text: "Listening...", isUser: true }]);
        elevenLabsWebSocket.send(JSON.stringify({
          type: "input_audio_buffer.commit"
        }));
        startStreamingMicToElevenLabs();
      } else {
        audioChunksRef.current = [];
        
        if (!stream) {
          throw new Error("No microphone access");
        }
        
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = mediaRecorder;
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };
        
        mediaRecorder.onstop = processVoiceInput;
        
        mediaRecorder.start();
        toast.info("Listening to your question...");
      }
    } catch (error) {
      console.error("Error starting voice recording:", error);
      setIsListening(false);
      toast.error(`Could not start recording: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  const startStreamingMicToElevenLabs = async () => {
    if (!stream || !elevenLabsWebSocket) return;
    
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      }
      
      audioSourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      
      // Create a script processor node to process audio data
      audioProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      // Configure the audio processor to send audio data to Eleven Labs
      audioProcessorRef.current.onaudioprocess = (e) => {
        if (isListening && elevenLabsWebSocket && elevenLabsWebSocket.readyState === WebSocket.OPEN) {
          const inputData = e.inputBuffer.getChannelData(0);
          const audioData = encodeAudioForElevenLabs(inputData);
          
          elevenLabsWebSocket.send(JSON.stringify({
            type: "input_audio_buffer.append",
            audio: audioData
          }));
        }
      };
      
      // Connect the source to the processor and the processor to the destination
      audioSourceRef.current.connect(audioProcessorRef.current);
      audioProcessorRef.current.connect(audioContextRef.current.destination);
    } catch (error) {
      console.error("Error setting up audio streaming:", error);
      stopVoiceRecording();
      toast.error("Failed to set up audio streaming. Try again.");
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

  const stopVoiceRecording = () => {
    setIsListening(false);
    
    if (elevenLabsEnabled && elevenLabsWebSocket && elevenLabsWebSocket.readyState === WebSocket.OPEN) {
      if (audioSourceRef.current && audioProcessorRef.current) {
        audioSourceRef.current.disconnect();
        audioProcessorRef.current.disconnect();
        audioSourceRef.current = null;
        audioProcessorRef.current = null;
      }
      
      elevenLabsWebSocket.send(JSON.stringify({
        type: "response.create"
      }));
      
      const updatedMessages = [...donnaMessages];
      const listeningIndex = updatedMessages.findIndex(msg => msg.isUser && msg.text === "Listening...");
      
      if (listeningIndex >= 0) {
        updatedMessages[listeningIndex] = {
          text: "Processing...",
          isUser: true
        };
        setDonnaMessages(updatedMessages);
      }
      
      setDonnaMessages(prev => [...prev, { text: "Speaking...", isUser: false }]);
      setAudioPlaying(true);
    } else if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      toast.info("Processing your question...");
      setIsProcessing(true);
    }
  };

  const processVoiceInput = async () => {
    try {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        const base64Audio = reader.result?.toString().split(',')[1];
        
        if (!base64Audio) {
          throw new Error("Failed to convert audio to base64");
        }
        
        const { data, error } = await supabase.functions.invoke("voice-chat", {
          body: { audio: base64Audio }
        });
        
        if (error) {
          throw error;
        }
        
        if (data) {
          if (data.text) {
            setDonnaMessages(prev => [...prev, { text: data.text, isUser: true }]);
          }
          
          if (data.answer) {
            setDonnaMessages(prev => [...prev, { text: data.answer, isUser: false }]);
            
            if (data.error && data.error.includes("quota")) {
              toast.warning("Voice response unavailable due to API limits. Reading text response instead.");
            }
          }
          
          if (data.audio && audioElementRef.current) {
            const audioSrc = `data:audio/mp3;base64,${data.audio}`;
            audioElementRef.current.src = audioSrc;
            audioElementRef.current.play();
          } else if (data.answer && !data.audio) {
            if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(data.answer);
              utterance.lang = 'en-US';
              utterance.rate = 1;
              utterance.pitch = 1;
              
              utterance.onstart = () => setAudioPlaying(true);
              utterance.onend = () => setAudioPlaying(false);
              utterance.onerror = () => setAudioPlaying(false);
              
              window.speechSynthesis.speak(utterance);
            }
          }
        }
      };
    } catch (error) {
      console.error("Error processing voice:", error);
      toast.error(`Processing error: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendTextMessage = async (message: string) => {
    try {
      setDonnaMessages(prev => [...prev, { text: message, isUser: true }]);
      
      if (elevenLabsEnabled && elevenLabsWebSocket && elevenLabsWebSocket.readyState === WebSocket.OPEN) {
        currentTranscriptRef.current = "";
        elevenLabsWebSocket.send(JSON.stringify({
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
        elevenLabsWebSocket.send(JSON.stringify({
          type: "response.create"
        }));
        setDonnaMessages(prev => [...prev, { text: "Speaking...", isUser: false }]);
        setAudioPlaying(true);
      } else {
        const { data, error } = await supabase.functions.invoke("voice-chat", {
          body: { text: message }
        });
        
        if (error) {
          throw error;
        }
        
        if (data) {
          if (data.answer) {
            setDonnaMessages(prev => [...prev, { text: data.answer, isUser: false }]);
            
            if (data.error && data.error.includes("quota")) {
              toast.warning("Voice response unavailable due to API limits. Reading text response instead.");
            }
          }
          
          if (data.audio && audioElementRef.current) {
            const audioSrc = `data:audio/mp3;base64,${data.audio}`;
            audioElementRef.current.src = audioSrc;
            audioElementRef.current.play();
          } else if (data.answer && !data.audio) {
            if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(data.answer);
              utterance.lang = 'en-US';
              utterance.rate = 1;
              utterance.pitch = 1;
              
              utterance.onstart = () => setAudioPlaying(true);
              utterance.onend = () => setAudioPlaying(false);
              utterance.onerror = () => setAudioPlaying(false);
              
              window.speechSynthesis.speak(utterance);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error sending text message:", error);
      toast.error(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-black">
      <div className="flex justify-between items-center px-4 py-3 bg-gray-900 border-b border-white/10">
        <div className="flex items-center">
          <h2 className="text-white font-medium">Immigration Consultation</h2>
          <span className="ml-2 text-sm text-gray-400">1:23</span>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" className="text-white" onClick={() => toast.info("Recording feature coming soon")}>
            <div className="flex items-center">
              <span className="h-2 w-2 rounded-full bg-red-500 mr-2"></span>
              REC
            </div>
          </Button>
          {elevenLabsConnecting && (
            <span className="text-xs text-blue-400 animate-pulse">Connecting to Eleven Labs...</span>
          )}
          {elevenLabsEnabled && (
            <span className="text-xs text-green-400">Eleven Labs Voice Active</span>
          )}
        </div>
      </div>

      <div className="flex flex-1 h-full">
        <div className="flex-1 bg-black flex flex-col relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 h-full">
            <div className="bg-gray-800 rounded-lg overflow-hidden relative aspect-video flex items-center justify-center">
              <Avatar className="h-32 w-32">
                <AvatarImage alt="Donna" className="object-scale-down" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                <AvatarFallback className="bg-primary text-white text-5xl">D</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded-md text-white text-sm flex items-center">
                <span>Donna</span>
                {!micOn && <MicOff size={16} className="ml-2" />}
              </div>
              <div className="absolute bottom-4 right-4 flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  className={cn("bg-black/50 border-white/20 text-white rounded-full h-10 w-10 p-0", 
                    isListening && "bg-red-500 hover:bg-red-600 border-transparent"
                  )}
                  onClick={isListening ? stopVoiceRecording : startVoiceRecording}
                  disabled={isProcessing || audioPlaying || elevenLabsConnecting}
                >
                  {isListening ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </Button>
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg overflow-hidden relative aspect-video">
              {cameraOn ? (
                <video
                  ref={setLocalVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Avatar className="h-32 w-32 bg-gray-700">
                    <AvatarFallback className="text-5xl">{userName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </div>
              )}
              <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded-md text-white text-sm flex items-center">
                <span>{userName} (You)</span>
                {!micOn && <MicOff size={16} className="ml-2" />}
              </div>
            </div>
          </div>

          {(chatOpen || participantsOpen) && (
            <div className="absolute top-0 right-0 h-full bg-gray-900 w-80 border-l border-white/10 overflow-y-auto">
              {chatOpen && (
                <div className="flex flex-col h-full">
                  <div className="flex justify-between items-center p-4 border-b border-white/10">
                    <h3 className="text-white font-medium">Chat with Donna</h3>
                    <Button variant="ghost" size="sm" onClick={() => setChatOpen(false)}>
                      <MoreVertical size={18} />
                    </Button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {donnaMessages.map((msg, index) => (
                      <div 
                        key={index} 
                        className={cn(
                          "p-3 rounded-lg max-w-[80%]",
                          msg.isUser 
                            ? "bg-blue-600 ml-auto" 
                            : "bg-gray-800"
                        )}
                      >
                        <div className="text-sm text-gray-400 mb-1">
                          {msg.isUser ? userName : 'Donna'}
                        </div>
                        <div className="text-white">{msg.text}</div>
                      </div>
                    ))}
                    {(isListening || isProcessing || audioPlaying) && !donnaMessages.some(msg => msg.text === "Listening..." || msg.text === "Processing..." || msg.text === "Speaking...") && (
                      <div className="bg-gray-800 p-3 rounded-lg">
                        <div className="text-sm text-gray-400 mb-1">Donna</div>
                        <div className="text-white">
                          {isListening && "Listening..."}
                          {isProcessing && "Processing..."}
                          {audioPlaying && "Speaking..."}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 border-t border-white/10">
                    <ChatInput 
                      onSendMessage={handleSendTextMessage} 
                      disabled={isListening || isProcessing || audioPlaying || elevenLabsConnecting}
                    />
                  </div>
                </div>
              )}
              
              {participantsOpen && (
                <div className="p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-white font-medium">Participants (2)</h3>
                    <Button variant="ghost" size="sm" onClick={() => setParticipantsOpen(false)}>
                      <MoreVertical size={18} />
                    </Button>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center justify-between p-2 hover:bg-gray-800 rounded-md">
                      <div className="flex items-center">
                        <Avatar className="h-8 w-8 mr-2">
                          <AvatarFallback>D</AvatarFallback>
                        </Avatar>
                        <span className="text-white">Donna</span>
                      </div>
                      <div>
                        <MicOff size={16} className="text-gray-400" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 hover:bg-gray-800 rounded-md">
                      <div className="flex items-center">
                        <Avatar className="h-8 w-8 mr-2">
                          <AvatarFallback>{userName.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <span className="text-white">{userName} (You)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {!micOn && <MicOff size={16} className="text-gray-400" />}
                        {!cameraOn && <CameraOff size={16} className="text-gray-400" />}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="bg-gray-900 px-4 py-3 flex justify-between items-center border-t border-white/10">
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleMic} 
            className={cn(
              "rounded-full p-3 flex items-center justify-center", 
              micOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"
            )} 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            {micOn ? <Mic size={20} className="text-white" /> : <MicOff size={20} className="text-white" />}
          </button>
          
          <button 
            onClick={toggleCamera} 
            className={cn(
              "rounded-full p-3 flex items-center justify-center", 
              cameraOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"
            )} 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            {cameraOn ? <Camera size={20} className="text-white" /> : <CameraOff size={20} className="text-white" />}
          </button>
          
          <button 
            onClick={() => setChatOpen(!chatOpen)}
            className={cn(
              "rounded-full p-3 flex items-center justify-center",
              chatOpen ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-700 hover:bg-gray-600"
            )} 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            <MessageSquare size={20} className="text-white" />
          </button>
          
          <button 
            onClick={() => setParticipantsOpen(!participantsOpen)}
            className={cn(
              "rounded-full p-3 flex items-center justify-center",
              participantsOpen ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-700 hover:bg-gray-600"
            )} 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            <Users size={20} className="text-white" />
          </button>
          
          <button 
            onClick={onEndCall}
            className="rounded-full p-3 flex items-center justify-center bg-red-500 hover:bg-red-600" 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            <PhoneOff size={20} className="text-white" />
          </button>
        </div>
        
        <div>
          <Button variant="ghost" size="sm" className="text-white" onClick={() => toast.info("Share feature coming soon")}>
            <Share size={18} />
            <span className="ml-2">Share</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MeetingInterface;
