
import React, { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, MessageSquare, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChatInput } from "@/components/ChatInput";
import { supabase } from "@/integrations/supabase/client";
import { Message } from "@/types/chat";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [userSpeakingLevel, setUserSpeakingLevel] = useState(0);
  const [userIsSpeaking, setUserIsSpeaking] = useState(false);
  const [donnaIsThinking, setDonnaIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const introSentRef = useRef(false);
  const connectionAttemptsRef = useRef(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const silenceTimeoutRef = useRef<number | null>(null);
  const isProcessingRef = useRef<boolean>(false);

  // Set up audio element for playing responses
  useEffect(() => {
    audioElRef.current = new Audio();
    audioElRef.current.autoplay = true;
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      disconnectElevenLabs();
    };
  }, []);

  // Initialize ElevenLabs connection
  useEffect(() => {
    if (micOn) {
      connectToElevenLabs();
    }
  }, [micOn]);

  // Set video stream
  useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Set up audio analyzer for speech detection
  useEffect(() => {
    if (stream && micOn) {
      setupAudioAnalyzer();
    }
    
    return () => {
      if (analyserRef.current) {
        if (audioSourceRef.current) {
          audioSourceRef.current.disconnect();
        }
        analyserRef.current = null;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [stream, micOn, isListening]);

  // Set up audio analyzer to detect speech
  const setupAudioAnalyzer = () => {
    if (!stream) return;
    
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      if (audioSourceRef.current) {
        audioSourceRef.current.disconnect();
      }
      
      audioSourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      audioSourceRef.current.connect(analyserRef.current);
      
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const analyzeAudio = () => {
        if (!analyserRef.current || !isListening) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        
        const average = sum / bufferLength;
        setUserSpeakingLevel(average);
        
        // Consider the user speaking if the average is above a threshold
        const isSpeakingNow = average > 15;
        setUserIsSpeaking(isSpeakingNow);
        
        // If user was speaking but now stopped, set a timeout to automatically stop listening
        if (isSpeakingNow) {
          if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
            silenceTimeoutRef.current = null;
          }
        } else if (userIsSpeaking && !isSpeakingNow && isListening && !isProcessingRef.current) {
          // Only set the timeout if it's not already set
          if (!silenceTimeoutRef.current) {
            silenceTimeoutRef.current = window.setTimeout(() => {
              console.log("Silence detected, stopping listening automatically");
              if (isListening && !isProcessingRef.current) {
                handleMicToggle(); // This will stop listening and process the transcript
              }
              silenceTimeoutRef.current = null;
            }, 1500); // Stop listening after 1.5 seconds of silence
          }
        }
        
        animationFrameRef.current = requestAnimationFrame(analyzeAudio);
      };
      
      analyzeAudio();
    } catch (error) {
      console.error("Error setting up audio analyzer:", error);
    }
  };

  // Connect to ElevenLabs
  const connectToElevenLabs = async () => {
    try {
      if (connectionAttemptsRef.current > 3) {
        toast.error("Failed to connect to voice service after multiple attempts");
        return;
      }
      
      connectionAttemptsRef.current++;
      setIsLoadingResponse(true);
      
      // Get a signed URL from our edge function
      const { data, error } = await supabase.functions.invoke("elevenlabs-url", {
        body: { 
          voiceId: voiceId || "EXAVITQu4vr4xnSDxMaL", // Default to ElevenLabs Sarah voice
          instructions: `You are Donna, a friendly and helpful immigration assistant. 
            You're speaking with ${userName} in a video consultation. Be conversational, 
            natural, and friendly. Ask follow-up questions to engage the user more deeply.
            Keep your responses relatively short and conversational. Show empathy and 
            maintain a warm, professional tone throughout the conversation.
            Avoid simply listing information - have a natural back-and-forth conversation.`
        }
      });
      
      if (error) throw new Error(error.message || "Failed to get connection URL");
      
      const elevenlabsUrl = data?.url;
      if (!elevenlabsUrl) throw new Error("No URL received from server");
      
      // Set up WebRTC connection
      pcRef.current = new RTCPeerConnection();
      
      // Handle audio stream
      pcRef.current.ontrack = (event) => {
        if (audioElRef.current && event.streams && event.streams[0]) {
          audioElRef.current.srcObject = event.streams[0];
          setIsSpeaking(true);
          setDonnaIsThinking(false);
          audioElRef.current.onended = () => setIsSpeaking(false);
        }
      };
      
      // Add local microphone
      if (micOn && stream) {
        const audioTracks = stream.getAudioTracks();
        if (audioTracks.length > 0) {
          pcRef.current.addTrack(audioTracks[0], stream);
        } else {
          const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          micStream.getAudioTracks().forEach(track => {
            pcRef.current?.addTrack(track, micStream);
          });
        }
      }
      
      // Set up data channel
      dcRef.current = pcRef.current.createDataChannel("elevenlabs");
      
      dcRef.current.onopen = () => {
        setIsConnected(true);
        toast.success("Voice connection established");
        
        // Send intro message if not already sent
        if (!introSentRef.current) {
          setTimeout(() => {
            sendTextMessage("Hi there! I'm Donna, your immigration assistant. How can I help you with your immigration questions today?");
            introSentRef.current = true;
          }, 1000);
        }
      };
      
      dcRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("Received from ElevenLabs:", data);
          
          if (data.type === 'transcript') {
            setTranscript(data.text || "");
            setIsListening(false);
            isProcessingRef.current = true;
            
            // Add user message when a complete transcript is received
            if (data.text && data.text.trim() !== "") {
              const userMessage = {
                text: data.text,
                isUser: true
              };
              setMessages(prev => [...prev, userMessage]);
              
              // Set thinking state so UI shows Donna is thinking about response
              setDonnaIsThinking(true);
            } else {
              // If transcript is empty, restart listening
              setTimeout(() => {
                if (inputMode === "voice" && !isSpeaking) {
                  setIsListening(true);
                  setDonnaIsThinking(false);
                  isProcessingRef.current = false;
                  if (dcRef.current && dcRef.current.readyState === 'open') {
                    dcRef.current.send(JSON.stringify({ type: 'start_listening' }));
                  }
                }
              }, 500);
            }
          } else if (data.type === 'generation') {
            if (data.status === 'started') {
              setIsSpeaking(true);
              setDonnaIsThinking(false);
            } else if (data.status === 'done') {
              setIsSpeaking(false);
              
              // Automatically restart listening in voice mode
              setTimeout(() => {
                if (inputMode === "voice" && !isListening) {
                  setIsListening(true);
                  isProcessingRef.current = false;
                  if (dcRef.current && dcRef.current.readyState === 'open') {
                    dcRef.current.send(JSON.stringify({ type: 'start_listening' }));
                  }
                }
              }, 1000);
            }
            
            if (data.text && data.text.trim() !== "") {
              // Add assistant message
              const assistantMessage = {
                text: data.text,
                isUser: false
              };
              setMessages(prev => [...prev, assistantMessage]);
            }
          } else if (data.type === 'speech.started') {
            setIsSpeaking(true);
            setDonnaIsThinking(false);
          } else if (data.type === 'speech.ended') {
            setIsSpeaking(false);
            
            // Automatically restart listening in voice mode
            setTimeout(() => {
              if (inputMode === "voice" && !isListening) {
                setIsListening(true);
                isProcessingRef.current = false;
                if (dcRef.current && dcRef.current.readyState === 'open') {
                  dcRef.current.send(JSON.stringify({ type: 'start_listening' }));
                }
              }
            }, 1000);
          } else if (data.type === 'listening.started') {
            setIsListening(true);
            isProcessingRef.current = false;
          } else if (data.type === 'listening.ended') {
            setIsListening(false);
          }
        } catch (error) {
          console.error("Error parsing message:", error);
          isProcessingRef.current = false;
        }
      };
      
      // Create offer
      const offer = await pcRef.current.createOffer();
      await pcRef.current.setLocalDescription(offer);
      
      // Send offer to ElevenLabs
      const response = await fetch(elevenlabsUrl, {
        method: "POST",
        body: offer.sdp,
        headers: {
          'Content-Type': 'application/sdp'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to connect: ${response.statusText}`);
      }
      
      const sdpAnswer = await response.text();
      const answer = {
        type: 'answer' as RTCSdpType,
        sdp: sdpAnswer
      };
      
      await pcRef.current.setRemoteDescription(answer);
      setConversationId(data?.conversationId || null);
      setIsLoadingResponse(false);
      setIsConnected(true);
      
      // Start listening automatically in voice mode
      if (inputMode === "voice") {
        setTimeout(() => {
          setIsListening(true);
          if (dcRef.current && dcRef.current.readyState === 'open') {
            dcRef.current.send(JSON.stringify({ type: 'start_listening' }));
          }
        }, 2000);
      }
      
    } catch (error) {
      console.error("Error connecting to ElevenLabs:", error);
      toast.error("Could not connect to voice service");
      setIsLoadingResponse(false);
      isProcessingRef.current = false;
      
      // Retry after a delay if not too many attempts
      if (connectionAttemptsRef.current < 3) {
        setTimeout(() => {
          connectToElevenLabs();
        }, 2000);
      }
    }
  };
  
  // Disconnect from ElevenLabs
  const disconnectElevenLabs = () => {
    try {
      isProcessingRef.current = false;
      
      // Close data channel
      if (dcRef.current) {
        dcRef.current.close();
        dcRef.current = null;
      }
      
      // Close peer connection
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      
      // Clean up audio context
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      
      // Clean up audio source
      if (audioSourceRef.current) {
        audioSourceRef.current.disconnect();
        audioSourceRef.current = null;
      }
      
      setIsConnected(false);
      setIsListening(false);
      setIsSpeaking(false);
      setDonnaIsThinking(false);
    } catch (error) {
      console.error("Error disconnecting:", error);
    }
  };
  
  // Send text message
  const sendTextMessage = (text: string) => {
    if (!dcRef.current || dcRef.current.readyState !== 'open') {
      console.error("Data channel not ready");
      toast.error("Voice connection not ready");
      return;
    }
    
    const message = {
      text: text,
      conversationId: conversationId || undefined
    };
    
    dcRef.current.send(JSON.stringify(message));
  };
  
  // Handle mic toggle
  const handleMicToggle = () => {
    if (!isConnected) {
      connectToElevenLabs();
      return;
    }
    
    if (isProcessingRef.current) {
      console.log("Still processing previous input, ignoring mic toggle");
      return;
    }
    
    setIsListening(!isListening);
    
    if (dcRef.current && dcRef.current.readyState === 'open') {
      if (!isListening) {
        // Clear any existing silence timeout
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }
        dcRef.current.send(JSON.stringify({ type: 'start_listening' }));
      } else {
        // User manually stopped listening, process what was heard
        isProcessingRef.current = true;
        dcRef.current.send(JSON.stringify({ type: 'stop_listening' }));
      }
    }
  };
  
  // Handle sending chat message
  const handleSendMessage = (message: string) => {
    if (message.trim() === '') return;
    
    // Add user message
    const userMessage = {
      text: message,
      isUser: true
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Send to ElevenLabs
    setDonnaIsThinking(true);
    sendTextMessage(message);
  };

  const handleInputModeChange = (value: string) => {
    setInputMode(value as "voice" | "both");
    
    // If changing to voice mode, start listening automatically
    if (value === "voice" && isConnected && !isListening && !isSpeaking) {
      setTimeout(() => {
        setIsListening(true);
        if (dcRef.current && dcRef.current.readyState === 'open') {
          dcRef.current.send(JSON.stringify({ type: 'start_listening' }));
        }
      }, 500);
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
          
          {isConnected ? (
            <div className="text-green-500 text-sm flex items-center">
              <span className={cn("h-2 w-2 rounded-full bg-green-500 mr-2", 
                (isListening || isSpeaking || donnaIsThinking) && "animate-pulse")}></span>
              {isListening ? "Listening..." : isSpeaking ? "Donna speaking..." : donnaIsThinking ? "Donna thinking..." : "Voice Connected"}
            </div>
          ) : (
            <div className="text-yellow-500 text-sm flex items-center">
              <span className="h-2 w-2 rounded-full bg-yellow-500 mr-2 animate-pulse"></span>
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
                <span>Donna {isSpeaking ? '(Speaking...)' : donnaIsThinking ? '(Thinking...)' : isListening ? '(Listening...)' : isConnected ? '(Ready...)' : '(Connecting...)'}</span>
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
              
              {/* Voice level indicator */}
              {isListening && (
                <div className="absolute top-4 left-4 right-4 flex flex-col gap-2">
                  <div className={cn(
                    "bg-blue-500/20 border border-blue-500/30 px-3 py-2 rounded-md text-white text-sm flex items-center justify-between",
                    userIsSpeaking && "animate-pulse bg-blue-600/40 border-blue-600/50"
                  )}>
                    <span className="flex items-center">
                      <span className={cn(
                        "inline-block h-2 w-2 bg-blue-500 rounded-full mr-2",
                        userIsSpeaking && "animate-ping bg-blue-600"
                      )}></span>
                      {userIsSpeaking ? "Speaking..." : "Listening..."}
                    </span>
                  </div>
                  
                  {/* Voice level visualization */}
                  <div className="h-2 bg-gray-800/70 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-100"
                      style={{ width: `${Math.min(userSpeakingLevel * 2, 100)}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chat and controls */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gray-900/80 backdrop-blur-sm">
            <div className="flex justify-center gap-3 mb-4">
              <button 
                onClick={handleMicToggle} 
                className={cn(
                  "rounded-full p-3 flex items-center justify-center w-12 h-12", 
                  isListening 
                    ? "bg-blue-500 hover:bg-blue-600 text-white" 
                    : "bg-gray-700 hover:bg-gray-600 text-white"
                )} 
                disabled={isProcessingRef.current}
              >
                <Mic size={20} className={cn(isListening && "animate-pulse")} />
              </button>
              
              <button 
                onClick={toggleCamera} 
                className={cn(
                  "rounded-full p-3 flex items-center justify-center w-12 h-12", 
                  !cameraOn ? "bg-red-500 hover:bg-red-600" : "bg-gray-700 hover:bg-gray-600"
                )} 
              >
                {cameraOn ? <Camera size={20} className="text-white" /> : <CameraOff size={20} className="text-white" />}
              </button>
              
              <button 
                onClick={onEndCall} 
                className="rounded-full p-3 flex items-center justify-center bg-red-500 hover:bg-red-600 w-12 h-12"
              >
                <PhoneOff size={20} className="text-white" />
              </button>
              
              <button 
                onClick={() => setChatOpen(!chatOpen)} 
                className={cn(
                  "rounded-full p-3 flex items-center justify-center w-12 h-12",
                  chatOpen ? "bg-blue-500 text-white" : "bg-gray-700 text-white hover:bg-gray-600"
                )}
              >
                <MessageSquare size={20} />
              </button>
              
              <button 
                onClick={() => setParticipantsOpen(!participantsOpen)} 
                className={cn(
                  "rounded-full p-3 flex items-center justify-center w-12 h-12",
                  participantsOpen ? "bg-blue-500 text-white" : "bg-gray-700 text-white hover:bg-gray-600"
                )}
              >
                <Users size={20} />
              </button>
            </div>
            
            {inputMode === "both" && (
              <ChatInput 
                onSendMessage={handleSendMessage}
                disabled={isLoadingResponse || !isConnected || isProcessingRef.current}
                placeholder={isConnected ? "Type a message..." : "Connecting..."}
                isListening={isListening}
                isSpeaking={isSpeaking}
                onMicToggle={handleMicToggle}
              />
            )}
          </div>

          {/* Chat sidebar */}
          {chatOpen && (
            <div className="absolute top-0 right-0 h-full bg-gray-900 w-80 border-l border-white/10 overflow-y-auto">
              <div className="flex flex-col h-full">
                <div className="flex justify-between items-center p-4 border-b border-white/10">
                  <h3 className="text-white font-medium">Chat with Donna</h3>
                  <Button variant="ghost" size="sm" onClick={() => setChatOpen(false)}>
                    <X className="h-4 w-4 text-gray-400" />
                  </Button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message, index) => (
                    <div 
                      key={index} 
                      className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div 
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.isUser 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-gray-800 text-white'
                        }`}
                      >
                        {message.text}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                
                <div className="p-4 border-t border-white/10">
                  <ChatInput 
                    onSendMessage={handleSendMessage}
                    disabled={isLoadingResponse || !isConnected || isProcessingRef.current}
                    placeholder={isConnected ? "Type a message..." : "Connecting..."}
                  />
                </div>
              </div>
            </div>
          )}
          
          {/* Participants sidebar */}
          {participantsOpen && (
            <div className="absolute top-0 right-0 h-full bg-gray-900 w-80 border-l border-white/10 overflow-y-auto">
              <div className="flex justify-between items-center p-4 border-b border-white/10">
                <h3 className="text-white font-medium">Participants</h3>
                <Button variant="ghost" size="sm" onClick={() => setParticipantsOpen(false)}>
                  <X className="h-4 w-4 text-gray-400" />
                </Button>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage alt="Donna" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                    <AvatarFallback>D</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-white">Donna</p>
                    <p className="text-xs text-gray-400">Immigration Assistant</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback>{userName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-white">{userName}</p>
                    <p className="text-xs text-gray-400">You</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeetingInterface;
