import React, { useState, useEffect, useCallback, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Share, MessageSquare, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useVoiceChat } from "@/hooks/useVoiceChat";
import { VoiceChatControls } from "./VoiceChatControls";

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
  const [currentTime, setCurrentTime] = useState(new Date());
  const [callDuration, setCallDuration] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [aiInputValue, setAiInputValue] = useState("");
  const [initAttempted, setInitAttempted] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [manualRetry, setManualRetry] = useState(false);

  const {
    startVoiceChat,
    stopVoiceChat,
    setVolume,
    processUserSpeech,
    sendTextMessage,
    isProcessing,
    isConnecting,
    isSpeaking,
    status,
    connectionAttempts,
    connectionError,
    messages
  } = useVoiceChat();

  // Audio recording references
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    let isActive = true;

    const initVoiceChat = async () => {
      try {
        if (!isActive) return;
        
        setInitAttempted(true);
        console.log("Automatically initializing voice chat with Donna");
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        if (!isActive) return;
        
        await startVoiceChat();
        toast.success("Voice chat connected - Donna is ready to speak with you");
      } catch (error) {
        if (!isActive) return;
        
        console.error("Failed to initialize voice chat:", error);
        
        if (retryCount < 2) {
          setRetryCount(prev => prev + 1);
          setTimeout(() => isActive && initVoiceChat(), 3000 * (retryCount + 1));
        }
      }
    };
    
    if (!initAttempted && !isProcessing && !manualRetry) {
      initVoiceChat();
    }
    
    return () => {
      isActive = false;
      stopVoiceChat();
    };
  }, [initAttempted, isProcessing, retryCount, manualRetry, startVoiceChat, stopVoiceChat]);

  useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setCallDuration(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setInputValue("");
    }
  };

  const handleAIInputSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (aiInputValue.trim()) {
      try {
        await sendTextMessage(aiInputValue);
        setAiInputValue("");
      } catch (error) {
        console.error("Error sending message:", error);
        toast.error("Failed to send message. Please try again.");
      }
    }
  };

  const handleVoiceChatToggle = async () => {
    if (isProcessing) {
      await stopVoiceChat();
      toast.info("Voice chat ended");
      setManualRetry(false);
    } else {
      setInitAttempted(true);
      setRetryCount(0);
      setManualRetry(true);
      
      try {
        await startVoiceChat();
        toast.success("Voice chat started - You can now speak with Donna");
      } catch (error) {
        console.error("Error toggling voice chat:", error);
      }
    }
  };

  const handleQuickChat = async () => {
    if (isProcessing && !isSpeaking) {
      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    }
  };

  const getStatusMessage = () => {
    if (isConnecting) {
      return "Connecting to Donna...";
    } else if (status === "connecting") {
      return "Establishing connection...";
    } else if (status === "connected") {
      return isSpeaking ? "Donna is speaking..." : "Listening...";
    } else if (connectionAttempts > 0 && connectionAttempts < 5) {
      return `Connection attempt ${connectionAttempts} failed. Trying again...`;
    } else if (connectionAttempts >= 5) {
      return "Connection attempts exhausted. Please check agent IDs.";
    } else {
      return "Click the microphone button to start talking with Donna";
    }
  };

  const renderTroubleshootingPanel = () => {
    if (connectionAttempts >= 3 || connectionError) {
      return (
        <div className="mt-4 p-3 bg-yellow-500/20 rounded-md">
          <p className="text-white/90 text-sm font-medium">
            Having trouble connecting? Try these steps:
          </p>
          <ul className="mt-2 list-disc pl-5 text-white/70 text-sm space-y-1">
            <li>Check your internet connection</li>
            <li>Refresh the page and try again</li>
            <li>Allow microphone access in your browser</li>
            <li>Try using a different browser (Chrome or Edge recommended)</li>
            <li>Disable VPN or proxy services if you're using them</li>
            <li>Update ElevenLabs agent IDs - current ones may be invalid</li>
            <li>Check if your browser is blocking third-party cookies</li>
            <li>Click the mic button below to manually attempt connection</li>
          </ul>
          <div className="mt-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleVoiceChatToggle}
              disabled={isConnecting}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
            >
              Retry Connection
            </Button>
          </div>
        </div>
      );
    }
    return null;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        
        reader.onloadend = async () => {
          if (typeof reader.result === 'string') {
            const base64Audio = reader.result.split(',')[1];
            
            try {
              await processUserSpeech(base64Audio);
            } catch (error) {
              console.error('Error processing voice:', error);
              toast.error("Failed to process your message. Please try again.");
            }
          }
        };
        
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  return (
    <div className="flex flex-col h-screen bg-black overflow-hidden">
      <div className="flex justify-between items-center px-6 py-3 bg-gray-900 border-b border-white/10 z-10">
        <div className="flex items-center">
          <h2 className="text-white font-medium">Immigration Consultation</h2>
          <div className="ml-4 px-3 py-1 rounded-full bg-black/30 text-white/80 text-sm flex items-center">
            <span className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
            {formatDuration(callDuration)}
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" className="text-white" onClick={() => toast.info("Recording feature coming soon")}>
            <div className="flex items-center">
              <span className="h-2 w-2 rounded-full bg-red-500 mr-2"></span>
              REC
            </div>
          </Button>
          <span className="text-white/50">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      <div className="flex-1 h-[calc(100vh-8rem)] overflow-hidden">
        <div className="flex w-full h-full">
          <div className="w-[60%] h-full flex flex-col items-center justify-center gap-4 p-4">
            <div className="w-full max-w-2xl bg-gradient-to-br from-gray-900 to-black rounded-xl overflow-hidden relative aspect-video flex items-center justify-center shadow-lg border border-white/5">
              <Avatar className="h-24 w-24">
                <AvatarImage alt="Donna" className="object-scale-down" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                <AvatarFallback className="bg-primary text-white text-4xl">D</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-md text-white text-sm flex items-center">
                <span>Donna</span>
                {!micOn && <MicOff size={16} className="ml-2" />}
              </div>
              <div className="absolute top-4 right-4 flex space-x-2">
                <span className="bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md">HD</span>
              </div>
            </div>

            <div className="w-full max-w-2xl bg-gradient-to-br from-gray-900 to-black rounded-xl overflow-hidden relative aspect-video shadow-lg border border-white/5">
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
                  <Avatar className="h-24 w-24 bg-gray-700">
                    <AvatarFallback className="text-4xl">{userName.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </div>
              )}
              <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-md text-white text-sm flex items-center">
                <span>{userName} (You)</span>
                {!micOn && <MicOff size={16} className="ml-2" />}
              </div>
              <div className="absolute top-4 right-4 flex space-x-2">
                <span className="bg-black/40 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-md">HD</span>
              </div>
            </div>
          </div>

          <div className="w-[40%] h-full border-l border-white/10 bg-gray-900">
            <div className="h-full flex flex-col p-4">
              <div className="bg-black/30 rounded-lg p-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white/90 text-lg font-medium">Conversation with Donna</h3>
                  <div className="flex items-center gap-2">
                    <VoiceChatControls
                      isProcessing={isProcessing}
                      isConnecting={isConnecting}
                      isSpeaking={isSpeaking}
                      onStart={handleVoiceChatToggle}
                      onStop={handleVoiceChatToggle}
                      onVolumeChange={setVolume}
                    />
                  </div>
                </div>
                
                <div className="space-y-4 flex-1 overflow-y-auto">
                  <div className="flex items-center space-x-2 text-white/70">
                    {isConnecting || status === "connected" ? (
                      <>
                        <span className={cn(
                          "h-2 w-2 rounded-full animate-pulse",
                          isConnecting ? "bg-yellow-500" : isSpeaking ? "bg-blue-500" : "bg-green-500"
                        )}></span>
                        <span>
                          {getStatusMessage()}
                        </span>
                      </>
                    ) : (
                      <p className="text-white/70 text-sm">
                        {getStatusMessage()}
                      </p>
                    )}
                  </div>
                  
                  {renderTroubleshootingPanel()}

                  {connectionError && (
                    <div className="mt-4 p-3 bg-red-500/10 rounded-md">
                      <p className="text-white/90 text-sm font-medium">
                        Connection error: {connectionError.message || "Unknown error"}
                      </p>
                      {connectionError.message && connectionError.message.includes("agent") && (
                        <p className="text-white/70 text-sm mt-1">
                          Your ElevenLabs agent IDs need to be updated in the useVoiceChat.ts file.
                        </p>
                      )}
                      <p className="text-white/70 text-sm mt-1">
                        Please try clicking the microphone button to reconnect.
                      </p>
                    </div>
                  )}

                  {status === "connected" && !isConnecting && !isSpeaking && (
                    <div className="mt-4 p-3 bg-green-500/10 rounded-md flex items-center justify-between">
                      <div>
                        <p className="text-white/90 text-sm">
                          Ready to talk with Donna
                        </p>
                        <p className="text-white/70 text-sm mt-1">
                          Click and hold to speak
                        </p>
                      </div>
                      <Button 
                        onMouseDown={startRecording}
                        onMouseUp={stopRecording}
                        onTouchStart={startRecording}
                        onTouchEnd={stopRecording}
                        className={cn(
                          "rounded-full p-3 flex items-center justify-center", 
                          isRecording ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600", 
                        )}
                      >
                        <Mic size={16} className="text-white" />
                      </Button>
                    </div>
                  )}
                  
                  {/* Message history */}
                  {messages.length > 0 && (
                    <div className="mt-4 space-y-4">
                      {messages.map((msg, index) => (
                        <div key={index} className={cn(
                          "p-3 rounded-lg",
                          msg.role === 'user' 
                            ? "bg-blue-500/20 ml-8" 
                            : "bg-gray-500/20 mr-8"
                        )}>
                          <p className="text-white/90 text-sm">
                            {msg.text}
                          </p>
                          <p className="text-white/50 text-xs mt-1">
                            {msg.role === 'user' ? 'You' : 'Donna'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <form onSubmit={handleAIInputSubmit} className="mt-4">
                  <Input
                    value={aiInputValue}
                    onChange={(e) => setAiInputValue(e.target.value)}
                    placeholder="Type message for Donna..."
                    className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 px-6 py-4 flex justify-between items-center border-t border-white/10">
        <div className="hidden md:flex items-center gap-2 text-gray-400 text-sm">
          <span>End-to-end encrypted</span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleMic} 
            className={cn(
              "rounded-full p-3 flex items-center justify-center transition-all", 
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
              "rounded-full p-3 flex items-center justify-center transition-all", 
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
              "rounded-full p-3 flex items-center justify-center transition-all",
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
              "rounded-full p-3 flex items-center justify-center transition-all",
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
            className="rounded-full p-3 flex items-center justify-center bg-red-500 hover:bg-red-600 transition-all" 
            style={{
              width: "48px",
              height: "48px"
            }}
          >
            <PhoneOff size={20} className="text-white" />
          </button>
        </div>
        
        <div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-white hidden md:flex" 
            onClick={() => toast.info("Share feature coming soon")}
          >
            <Share size={18} />
            <span className="ml-2">Share</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-white md:hidden" 
            onClick={() => toast.info("Share feature coming soon")}
          >
            <Share size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MeetingInterface;
