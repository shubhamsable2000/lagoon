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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [hasIntroduced, setHasIntroduced] = useState(false);
  const [introTimeout, setIntroTimeout] = useState<number | null>(null);
  const [hasSentIntroMessage, setHasSentIntroMessage] = useState(false);
  const introSentRef = useRef(false);
  const connectionAttemptRef = useRef(0);
  const introMessageTimeoutRef = useRef<number | null>(null);
  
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

  useEffect(() => {
    if (voiceId) {
      console.log('MeetingInterface received voiceId:', voiceId);
      updateVoiceId(voiceId);
    }
  }, [voiceId, updateVoiceId]);

  useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

  useEffect(() => {
    return () => {
      if (introMessageTimeoutRef.current) {
        clearTimeout(introMessageTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    console.log('Starting voice chat connection with voice ID:', voiceId || 'default');
    const initConnection = async () => {
      try {
        connectionAttemptRef.current += 1;
        console.log('Connection attempt:', connectionAttemptRef.current);
        
        const connected = await connect();
        console.log('Voice connection initiated, connected:', connected);
      } catch (error) {
        console.error('Error starting voice connection:', error);
        toast.error('Could not connect to voice service. Will retry automatically.');
        
        if (connectionAttemptRef.current < 2) {
          setTimeout(() => {
            initConnection();
          }, 2000);
        }
      }
    };
    
    initConnection();
    
    return () => {
      disconnect();
      if (introMessageTimeoutRef.current) {
        clearTimeout(introMessageTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isConnected && !hasSentIntroMessage && !introSentRef.current) {
      console.log('Voice connected, preparing to send introduction (single attempt)');
      
      introSentRef.current = true;
      
      if (introTimeout) {
        clearTimeout(introTimeout);
      }
      if (introMessageTimeoutRef.current) {
        clearTimeout(introMessageTimeoutRef.current);
      }
      
      introMessageTimeoutRef.current = window.setTimeout(() => {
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
          setHasIntroduced(true);
          setHasSentIntroMessage(true);
          
          console.log('Introduction message sent successfully');
        } catch (error) {
          console.error('Error sending introduction message:', error);
          toast.error('Could not send welcome message. Please try refreshing the page.');
          introSentRef.current = false;
          setHasSentIntroMessage(false);
        }
      }, 3000);
      
      setIntroTimeout(introMessageTimeoutRef.current);
      
      return () => {
        if (introMessageTimeoutRef.current) clearTimeout(introMessageTimeoutRef.current);
      };
    }
  }, [isConnected, hasSentIntroMessage, userName, sendTextMessage]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    if (isConnected) {
      toast.success("Voice connection established with Donna");
    }
  }, [isConnected]);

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

  const handleInputModeChange = (value: string) => {
    if (value === "voice") {
      toggleVoiceInput(true);
      setInputMode("voice");
    } else if (value === "both") {
      toggleVoiceInput(true);
      setInputMode("both");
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
              <span className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
              Voice Connected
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
                <span>Donna {isSpeaking ? '(Speaking...)' : isConnected ? '(Listening...)' : '(Connecting...)'}</span>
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
