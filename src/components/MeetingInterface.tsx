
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
  const [donnaMessages, setDonnaMessages] = useState<{text: string, isUser: boolean}[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Set stream to video element when component mounts or stream changes
  useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

  // Initialize audio element
  useEffect(() => {
    const audioElement = new Audio();
    
    audioElement.onplay = () => {
      console.log("Audio started playing");
      setAudioPlaying(true);
    };
    
    audioElement.onended = () => {
      console.log("Audio finished playing");
      setAudioPlaying(false);
    };
    
    audioElement.onerror = (e) => {
      console.error("Audio playback error:", e);
      setAudioPlaying(false);
      toast.error("Error playing audio response");
    };
    
    const enableAudio = () => {
      console.log("User interaction detected, attempting to play a silent sound to enable audio");
      const silentSound = new Audio("data:audio/mp3;base64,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", { volume: 0 });
      silentSound.play().catch(e => {
        console.log("Silent sound failed to play:", e);
      });
    };
    
    // Fix: Remove the second parameter from addEventListener
    document.addEventListener('click', enableAudio);
    audioElementRef.current = audioElement;

    return () => {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      document.removeEventListener('click', enableAudio);
    };
  }, []);

  // Debug audio element
  useEffect(() => {
    if (audioElementRef.current) {
      console.log("Audio element initialized:", audioElementRef.current);
    }
  }, [audioElementRef.current]);

  const startVoiceRecording = async () => {
    try {
      if (!micOn) {
        toast.error("Please turn on your microphone first");
        return;
      }
      
      setIsListening(true);
      audioChunksRef.current = [];
      
      if (!stream) {
        throw new Error("No microphone access");
      }
      
      console.log("Starting media recorder with stream:", stream);
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        console.log("Data available from recorder, size:", event.data.size);
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = processVoiceInput;
      
      mediaRecorder.start();
      toast.info("Listening to your question...");
    } catch (error) {
      console.error("Error starting voice recording:", error);
      setIsListening(false);
      toast.error(`Could not start recording: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };
  
  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      console.log("Stopping media recorder");
      mediaRecorderRef.current.stop();
      setIsListening(false);
      toast.info("Processing your question...");
      setIsProcessing(true);
    }
  };

  const processVoiceInput = async () => {
    try {
      console.log("Processing voice input, chunks:", audioChunksRef.current.length);
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      console.log("Created audio blob, size:", audioBlob.size);
      
      if (audioBlob.size === 0) {
        throw new Error("No audio data recorded");
      }
      
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      
      reader.onloadend = async () => {
        const base64Audio = reader.result?.toString().split(',')[1];
        
        if (!base64Audio) {
          throw new Error("Failed to convert audio to base64");
        }
        
        console.log("Sending audio data to voice-chat function, length:", base64Audio.length);
        
        // Send to voice-chat function
        const { data, error } = await supabase.functions.invoke("voice-chat", {
          body: { audio: base64Audio }
        });
        
        if (error) {
          console.error("Error from voice-chat function:", error);
          throw new Error(`Voice chat function error: ${error.message || JSON.stringify(error)}`);
        }
        
        console.log("Received response from voice-chat function:", data);
        
        if (data) {
          // Update chat with user message
          if (data.text) {
            setDonnaMessages(prev => [...prev, { text: data.text, isUser: true }]);
          }
          
          // Update chat with Donna's response
          if (data.answer) {
            setDonnaMessages(prev => [...prev, { text: data.answer, isUser: false }]);
          }
          
          // Play audio response
          if (data.audio && audioElementRef.current) {
            console.log("Playing audio response, length:", data.audio.length);
            const audioSrc = `data:audio/mp3;base64,${data.audio}`;
            audioElementRef.current.src = audioSrc;
            
            try {
              const playPromise = audioElementRef.current.play();
              if (playPromise !== undefined) {
                playPromise.catch(error => {
                  console.error("Error playing audio:", error);
                  toast.error("Could not play audio. Try clicking somewhere on the page first.");
                });
              }
            } catch (playError) {
              console.error("Exception playing audio:", playError);
              toast.error("Audio playback error. Please try again.");
            }
          } else {
            console.warn("No audio data received or audio element not available");
            if (data.error) {
              toast.error(`Audio error: ${data.error}`);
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
      console.log("Sending text message:", message);
      setDonnaMessages(prev => [...prev, { text: message, isUser: true }]);
      setIsProcessing(true);
      
      // Send text to voice-chat function
      const { data, error } = await supabase.functions.invoke("voice-chat", {
        body: { text: message }
      });
      
      if (error) {
        console.error("Error from voice-chat function:", error);
        throw new Error(`Voice chat function error: ${error.message || JSON.stringify(error)}`);
      }
      
      console.log("Received response from voice-chat function:", data);
      
      if (data) {
        // Update chat with Donna's response
        if (data.answer) {
          setDonnaMessages(prev => [...prev, { text: data.answer, isUser: false }]);
        }
        
        // Play audio response
        if (data.audio && audioElementRef.current) {
          console.log("Playing audio response from text input");
          const audioSrc = `data:audio/mp3;base64,${data.audio}`;
          audioElementRef.current.src = audioSrc;
          
          try {
            const playPromise = audioElementRef.current.play();
            if (playPromise !== undefined) {
              playPromise.catch(error => {
                console.error("Error playing audio:", error);
                toast.error("Could not play audio. Try clicking somewhere on the page first.");
              });
            }
          } catch (playError) {
            console.error("Exception playing audio:", playError);
            toast.error("Audio playback error. Please try again.");
          }
        } else if (data.error) {
          toast.error(`Audio error: ${data.error}`);
        }
      }
    } catch (error) {
      console.error("Error sending text message:", error);
      toast.error(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-full bg-black">
      {/* Meeting header */}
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
        </div>
      </div>

      {/* Meeting content */}
      <div className="flex flex-1 h-full">
        {/* Main video area */}
        <div className="flex-1 bg-black flex flex-col relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 h-full">
            {/* Donna's video */}
            <div className="bg-gray-800 rounded-lg overflow-hidden relative aspect-video flex items-center justify-center">
              <Avatar className="h-32 w-32">
                <AvatarImage alt="Donna" className="object-scale-down" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                <AvatarFallback className="bg-primary text-white text-5xl">D</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded-md text-white text-sm flex items-center">
                <span>Donna</span>
                {!micOn && <MicOff size={16} className="ml-2" />}
              </div>
              {/* Donna's voice controls */}
              <div className="absolute bottom-4 right-4 flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  className={cn("bg-black/50 border-white/20 text-white rounded-full h-10 w-10 p-0", 
                    isListening && "bg-red-500 hover:bg-red-600 border-transparent"
                  )}
                  onClick={isListening ? stopVoiceRecording : startVoiceRecording}
                  disabled={isProcessing || audioPlaying}
                >
                  {isListening ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </Button>
              </div>
            </div>

            {/* User's video */}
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

          {/* Side panel (chat or participants) */}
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
                    {(isListening || isProcessing || audioPlaying) && (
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
                      disabled={isListening || isProcessing || audioPlaying}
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

      {/* Meeting controls */}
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
