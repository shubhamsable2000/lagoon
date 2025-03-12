
import React, { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, MoreVertical, Share, MessageSquare, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatInput } from "@/components/ChatInput";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/types/chat";
import { useVoiceChat } from '@/hooks/useVoiceChat';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AudioRecorder, encodeAudioForAPI } from '@/hooks/useVoiceChat';

interface MeetingInterfaceProps {
  stream: MediaStream | null;
  userName: string;
  onEndCall: () => void;
  micOn: boolean;
  cameraOn: boolean;
  toggleMic: () => void;
  toggleCamera: () => void;
  voiceId?: string;
}

const MeetingInterface = ({
  stream,
  userName,
  onEndCall,
  micOn,
  cameraOn,
  toggleMic,
  toggleCamera,
  voiceId,
}: MeetingInterfaceProps) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [localVideoRef, setLocalVideoRef] = useState<HTMLVideoElement | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [inputMode, setInputMode] = useState<"voice" | "both">("both");
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const introMessageSent = useRef(false);
  const connectionAttemptRef = useRef(0);
  const audioChunksRef = useRef<Float32Array[]>([]);
  const recordingTimeoutRef = useRef<number | null>(null);
  const audioRecorderRef = useRef<AudioRecorder | null>(null);
  const silenceTimeoutRef = useRef<number | null>(null);
  const lastAudioLevelTimeRef = useRef<number>(Date.now());
  const silenceDetectionIntervalRef = useRef<number | null>(null);
  const processingAudioRef = useRef<boolean>(false);
  const consecutiveSilenceCountRef = useRef<number>(0);
  
  const { 
    connect, 
    disconnect, 
    isConnected, 
    isSpeaking, 
    transcript, 
    sendTextMessage,
    toggleVoiceInput,
    voiceInputEnabled,
    updateVoiceId,
    currentVoiceId
  } = useVoiceChat(voiceId);

  // Update voice ID when prop changes
  useEffect(() => {
    if (voiceId) {
      console.log('MeetingInterface received voiceId:', voiceId);
      updateVoiceId(voiceId);
    }
  }, [voiceId, updateVoiceId]);

  // Set video stream
  useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

  // Initialize voice chat connection
  useEffect(() => {
    console.log('Starting voice chat connection with voice ID:', voiceId || 'default');
    
    const initConnection = async () => {
      try {
        // Prevent multiple attempts
        if (connectionAttemptRef.current > 2) {
          console.log('Too many connection attempts, aborting');
          return;
        }
        
        connectionAttemptRef.current += 1;
        console.log('Connection attempt:', connectionAttemptRef.current);
        
        const connected = await connect();
        console.log('Voice connection initiated, connected:', connected);
        
        // Only send intro message after successful connection
        if (connected && !introMessageSent.current) {
          // Add sufficient delay before sending the intro message
          setTimeout(() => {
            sendIntroMessage();
          }, 2000);
        }
      } catch (error) {
        console.error('Error starting voice connection:', error);
        toast.error('Could not connect to voice service. Will retry automatically.');
        
        if (connectionAttemptRef.current < 3) {
          setTimeout(() => {
            initConnection();
          }, 2000);
        }
      }
    };
    
    // Start the connection
    initConnection();
    
    // Initialize audio recording capability
    setupAudioRecording();
    
    // Start listening immediately if in voice mode
    if (inputMode === "voice" && micOn) {
      setTimeout(() => {
        startRecording();
      }, 3000);
    }
    
    // Cleanup on unmount
    return () => {
      disconnect();
      stopRecording();
      if (silenceDetectionIntervalRef.current) {
        clearInterval(silenceDetectionIntervalRef.current);
      }
    };
  }, []);

  // Setup audio recording
  const setupAudioRecording = () => {
    if (!audioRecorderRef.current && micOn) {
      console.log('Setting up audio recorder');
      audioRecorderRef.current = new AudioRecorder((audioData) => {
        if (isRecording) {
          // Check audio levels for silence detection
          const audioLevel = calculateAudioLevel(audioData);
          
          if (audioLevel > 0.01) { // Threshold for speech detection
            lastAudioLevelTimeRef.current = Date.now();
            consecutiveSilenceCountRef.current = 0;
            if (silenceTimeoutRef.current) {
              clearTimeout(silenceTimeoutRef.current);
              silenceTimeoutRef.current = null;
            }
          } else {
            // Count consecutive silent chunks
            consecutiveSilenceCountRef.current++;
          }
          
          audioChunksRef.current.push(audioData);
        }
      });
      
      // Set up more aggressive silence detection
      if (silenceDetectionIntervalRef.current) {
        clearInterval(silenceDetectionIntervalRef.current);
      }
      
      silenceDetectionIntervalRef.current = window.setInterval(() => {
        if (isRecording && !processingAudioRef.current) {
          const timeSinceLastAudio = Date.now() - lastAudioLevelTimeRef.current;
          
          // If 1.2 seconds of silence or 5 consecutive silent chunks, stop recording
          if (timeSinceLastAudio > 1200 || consecutiveSilenceCountRef.current >= 5) {
            console.log(`Silence detected for ${timeSinceLastAudio}ms or ${consecutiveSilenceCountRef.current} consecutive silent chunks, processing audio`);
            stopRecordingAndProcess();
          }
        }
      }, 300);
    }
  };

  // Calculate audio level from audio data
  const calculateAudioLevel = (audioData: Float32Array): number => {
    let sum = 0;
    for (let i = 0; i < audioData.length; i++) {
      sum += Math.abs(audioData[i]);
    }
    return sum / audioData.length;
  };

  // Start recording user's voice
  const startRecording = async () => {
    if (isRecording || processingAudioRef.current) return;
    
    try {
      console.log('Starting audio recording');
      
      if (!audioRecorderRef.current) {
        setupAudioRecording();
      }
      
      if (audioRecorderRef.current) {
        await audioRecorderRef.current.start();
        setIsRecording(true);
        audioChunksRef.current = [];
        lastAudioLevelTimeRef.current = Date.now();
        consecutiveSilenceCountRef.current = 0;
        
        // Also set a maximum recording time of 8 seconds
        if (recordingTimeoutRef.current) {
          clearTimeout(recordingTimeoutRef.current);
        }
        
        recordingTimeoutRef.current = window.setTimeout(() => {
          console.log('Maximum recording time reached, stopping recording');
          stopRecordingAndProcess();
        }, 8000);
        
        toast.success('Listening...', { duration: 1500 });
      }
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Could not start listening. Please check microphone permissions.');
      setIsRecording(false);
      
      // Try again after a short delay
      setTimeout(() => {
        if (inputMode === "voice" && micOn) {
          startRecording();
        }
      }, 2000);
    }
  };

  // Stop recording and process the audio
  const stopRecordingAndProcess = async () => {
    if (!isRecording || processingAudioRef.current || audioChunksRef.current.length === 0) return;
    
    try {
      console.log('Stopping recording and processing audio');
      processingAudioRef.current = true;
      
      if (recordingTimeoutRef.current) {
        clearTimeout(recordingTimeoutRef.current);
        recordingTimeoutRef.current = null;
      }
      
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      
      setIsRecording(false);
      
      if (audioRecorderRef.current) {
        audioRecorderRef.current.stop();
      }
      
      if (audioChunksRef.current.length === 0) {
        console.log('No audio recorded, skipping processing');
        processingAudioRef.current = false;
        
        // Auto-restart recording in voice mode
        if (inputMode === "voice" && micOn) {
          setTimeout(() => {
            startRecording();
          }, 500);
        }
        return;
      }
      
      // Concatenate audio chunks
      let totalLength = 0;
      for (const chunk of audioChunksRef.current) {
        totalLength += chunk.length;
      }
      
      const mergedAudio = new Float32Array(totalLength);
      let offset = 0;
      
      for (const chunk of audioChunksRef.current) {
        mergedAudio.set(chunk, offset);
        offset += chunk.length;
      }
      
      // Encode and send audio
      const base64Audio = encodeAudioForAPI(mergedAudio);
      await processAudioInput(base64Audio);
      
    } catch (error) {
      console.error('Error processing recording:', error);
      toast.error('Error processing your voice. Please try again.');
    } finally {
      audioChunksRef.current = [];
      processingAudioRef.current = false;
      
      // Auto-restart recording in voice mode after a short delay
      if (inputMode === "voice" && micOn) {
        setTimeout(() => {
          startRecording();
        }, 1000);
      }
    }
  };

  // Process and send audio to backend
  const processAudioInput = async (base64Audio: string) => {
    if (!base64Audio) return;
    
    // Add user thinking message
    setMessages(prev => [
      ...prev, 
      {
        text: '🎤 Processing voice...',
        isUser: true
      }
    ]);
    
    setIsLoadingResponse(true);
    
    try {
      console.log('Sending audio to voice-chat function, length:', base64Audio.length);
      
      const response = await supabase.functions.invoke('voice-chat', {
        body: { 
          audio: base64Audio,
          voice_id: voiceId
        }
      });
      
      if (response.error) {
        throw new Error(response.error.message);
      }
      
      const { text, answer, audio } = response.data;
      
      if (text) {
        console.log('Received transcription:', text);
        console.log('Received answer:', answer);
        
        // Update user message with actual transcription
        setMessages(prev => prev.map((msg, i) => 
          i === prev.length - 1 && msg.text === '🎤 Processing voice...' 
            ? { ...msg, text: text || '(Could not transcribe audio)' } 
            : msg
        ));
        
        // Add AI response
        if (answer) {
          setMessages(prev => [
            ...prev,
            {
              text: answer,
              isUser: false
            }
          ]);
        }
        
        // Play audio if available
        if (audio) {
          const audioSrc = `data:audio/mpeg;base64,${audio}`;
          const audioEl = new Audio(audioSrc);
          try {
            await audioEl.play();
          } catch (e) {
            console.error('Error playing audio:', e);
            // Try again with user interaction
            document.addEventListener('click', () => audioEl.play(), { once: true });
          }
        }
      } else {
        // Handle empty transcription
        setMessages(prev => prev.map((msg, i) => 
          i === prev.length - 1 && msg.text === '🎤 Processing voice...' 
            ? { ...msg, text: '(Could not transcribe audio)' } 
            : msg
        ));
        
        setMessages(prev => [
          ...prev,
          {
            text: "I couldn't hear you clearly. Could you please speak again?",
            isUser: false
          }
        ]);
      }
    } catch (error) {
      console.error('Error processing audio input:', error);
      toast.error('Could not process voice. Please try again or use text input.');
      
      // Remove the processing message
      setMessages(prev => prev.filter(msg => msg.text !== '🎤 Processing voice...'));
    } finally {
      setIsLoadingResponse(false);
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current);
      recordingTimeoutRef.current = null;
    }
    
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    
    if (silenceDetectionIntervalRef.current) {
      clearInterval(silenceDetectionIntervalRef.current);
      silenceDetectionIntervalRef.current = null;
    }
    
    if (isRecording && audioRecorderRef.current) {
      audioRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Function to send introduction message
  const sendIntroMessage = () => {
    // Only send intro once
    if (introMessageSent.current) {
      console.log('Introduction already sent, skipping');
      return;
    }
    
    try {
      console.log('Sending introduction message to Donna...');
      const introMessage = `Hello ${userName}! I'm Donna, your immigration legal assistant. Welcome to our consultation. How can I help you today?`;
      
      setMessages(prev => [
        ...prev,
        {
          text: introMessage,
          isUser: false
        }
      ]);
      
      sendTextMessage(introMessage);
      introMessageSent.current = true;
      
      console.log('Introduction message sent successfully');
    } catch (error) {
      console.error('Error sending introduction message:', error);
      toast.error('Could not send welcome message. Please try refreshing the page.');
      
      // Reset flag to allow retry
      introMessageSent.current = false;
    }
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Show toast when connection is established
  useEffect(() => {
    if (isConnected) {
      toast.success("Voice connection established with Donna");
    }
  }, [isConnected]);

  // Add new transcript to messages
  useEffect(() => {
    if (transcript && transcript.trim() !== '' && !isLoadingResponse) {
      if (transcript.length > 10 && !messages.some(m => m.text.includes(transcript))) {
        setMessages(prev => [
          ...prev, 
          {
            text: transcript,
            isUser: false
          }
        ]);
      }
    }
  }, [transcript, isLoadingResponse, messages]);

  // Handle microphone toggle for voice input
  useEffect(() => {
    if (micOn) {
      setupAudioRecording();
      
      // Auto-start recording in voice mode
      if (inputMode === "voice" && !isRecording && !processingAudioRef.current) {
        startRecording();
      }
    } else if (audioRecorderRef.current) {
      stopRecording();
      audioRecorderRef.current.stop();
      audioRecorderRef.current = null;
    }
  }, [micOn]);

  const handleInputModeChange = (value: string) => {
    if (value === "voice") {
      toggleVoiceInput(true);
      setInputMode("voice");
      // Start listening when voice-only mode is activated
      if (micOn && !isRecording && !processingAudioRef.current) {
        startRecording();
      }
    } else if (value === "both") {
      toggleVoiceInput(true);
      setInputMode("both");
      // Stop auto-listening when in both mode
      if (isRecording) {
        stopRecordingAndProcess();
      }
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMessage = {
      text,
      isUser: true
    };
    setMessages(prev => [...prev, userMessage]);
    setIsLoadingResponse(true);
    
    try {
      console.log('Sending message to Donna:', text);
      sendTextMessage(text);
      
      const response = await supabase.functions.invoke('chat', {
        body: { 
          message: text,
          userProfile: { 
            visa_status: "unknown", 
            country_of_origin: "unknown"
          },
          isFirstMessage: false,
          isDetailedResponse: false
        },
      });
      
      if (response.error) throw response.error;
      
      const { answer } = response.data;
      console.log('Received response from chat function:', answer);
      
      if (!transcript) {
        const donnaMessage = {
          text: answer,
          isUser: false
        };
        
        setMessages(prev => [...prev, donnaMessage]);
      }
    } catch (error) {
      console.error('Error getting response:', error);
      toast.error("Failed to get response from Donna");
    } finally {
      setIsLoadingResponse(false);
    }
  };

  // Toggle mic button handler with voice recording
  const handleMicToggle = () => {
    if (!micOn) {
      // When turning mic on, just toggle the mic
      toggleMic();
    } else {
      // When mic is already on, toggle recording
      if (isRecording) {
        stopRecordingAndProcess();
      } else if (!processingAudioRef.current) {
        startRecording();
      }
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
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className="text-white text-sm">Input Mode:</span>
              <Select value={inputMode} onValueChange={handleInputModeChange}>
                <SelectTrigger className="w-[120px] bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Input Mode" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700 text-white">
                  <SelectItem value="voice">Voice Only</SelectItem>
                  <SelectItem value="both">Voice & Text</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {isConnected ? (
            <div className="text-green-500 text-sm flex items-center">
              <span className={cn("h-2 w-2 rounded-full bg-green-500 mr-2", isRecording && "animate-pulse")}></span>
              {isRecording ? "Listening..." : "Voice Connected"}
            </div>
          ) : (
            <div className="text-yellow-500 text-sm flex items-center">
              <span className="h-2 w-2 rounded-full bg-yellow-500 mr-2"></span>
              Connecting Voice...
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-1 h-full">
        <div className="flex-1 bg-black flex flex-col relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 h-full">
            <div className="bg-gray-800 rounded-lg overflow-hidden relative aspect-video flex items-center justify-center">
              <Avatar className={cn("h-32 w-32", isSpeaking && "animate-pulse")}>
                <AvatarImage alt="Donna" className="object-scale-down" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                <AvatarFallback className="bg-primary text-white text-5xl">D</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded-md text-white text-sm flex items-center">
                <span>Donna {isSpeaking ? '(Speaking...)' : isRecording ? '(Listening...)' : isConnected ? '(Ready...)' : '(Connecting...)'}</span>
                {!micOn && <MicOff size={16} className="ml-2" />}
              </div>
              {transcript && (
                <div className="absolute top-4 left-4 right-4 bg-black/50 px-3 py-2 rounded-md text-white text-sm max-h-36 overflow-y-auto">
                  {transcript}
                </div>
              )}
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
                    {messages.map((message, index) => (
                      <div 
                        key={index} 
                        className={cn(
                          "p-3 rounded-lg max-w-[85%]",
                          message.isUser ? "bg-blue-600 ml-auto" : "bg-gray-800"
                        )}
                      >
                        <div className="text-sm text-gray-400 mb-1">{message.isUser ? userName : "Donna"}</div>
                        <div className="text-white whitespace-pre-wrap">{message.text}</div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                  
                  <div className="p-3 border-t border-white/10">
                    <ChatInput 
                      onSendMessage={handleSendMessage} 
                      disabled={isLoadingResponse || inputMode === "voice"}
                      placeholder={inputMode === "voice" ? "Voice input only" : "Type a message..."}
                    />
                    {inputMode === "voice" && (
                      <div className="text-center text-gray-400 text-xs mt-2">
                        Voice input only mode. Switch to "Voice & Text" to enable text input.
                      </div>
                    )}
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
            onClick={handleMicToggle} 
            className={cn(
              "rounded-full p-3 flex items-center justify-center", 
              micOn && !isRecording ? "bg-gray-700 hover:bg-gray-600" : 
              isRecording ? "bg-green-600 hover:bg-green-700 animate-pulse" :
              "bg-red-500 hover:bg-red-600"
            )} 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            {micOn ? (isRecording ? <Mic size={20} className="text-white" /> : <Mic size={20} className="text-white" />) : <MicOff size={20} className="text-white" />}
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
