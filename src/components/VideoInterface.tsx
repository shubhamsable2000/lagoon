
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Mic, MicOff, Phone, PhoneOff, Video, VideoOff,
  MessageSquare, Bot, User, Settings
} from "lucide-react";

export const VideoInterface = () => {
  const { toast } = useToast();
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [activeSpeaker, setActiveSpeaker] = useState<'user' | 'donna'>('donna');
  const [donnaResponse, setDonnaResponse] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState<HTMLAudioElement | null>(null);
  const userVideoRef = useRef<HTMLVideoElement>(null);
  const donnaAudioRef = useRef<HTMLAudioElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  // Initialize user's camera when the call starts
  const initializeUserCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      localStreamRef.current = stream;
      
      if (userVideoRef.current) {
        userVideoRef.current.srcObject = stream;
      }
      
      return true;
    } catch (error) {
      console.error("Error accessing camera:", error);
      toast({
        title: "Camera Access Error",
        description: "Could not access your camera or microphone. Please check permissions.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Format call duration time
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Start the video call with Donna
  const startCall = async () => {
    setIsProcessing(true);
    
    const success = await initializeUserCamera();
    if (!success) {
      setIsProcessing(false);
      return;
    }
    
    try {
      // Simulating the AI agent connection
      setTimeout(() => {
        setIsCallActive(true);
        setIsProcessing(false);
        
        // Start the call timer
        timerRef.current = window.setInterval(() => {
          setCallDuration(prev => prev + 1);
        }, 1000);
        
        // Simulate Donna's initial greeting
        setTimeout(() => {
          setActiveSpeaker('donna');
          sendMessageToDonna("Hello");
        }, 1000);
      }, 2000);
    } catch (error) {
      console.error("Error starting call:", error);
      setIsProcessing(false);
      
      toast({
        title: "Connection Error",
        description: "Could not connect to Donna. Please try again.",
        variant: "destructive",
      });
    }
  };

  // End the call and clean up resources
  const endCall = () => {
    // Stop timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Stop audio playback
    if (audioPlaying) {
      audioPlaying.pause();
      setAudioPlaying(null);
    }
    
    // Stop camera/mic
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    
    // Reset states
    setIsCallActive(false);
    setDonnaResponse("");
    setUserMessage("");
    setIsMuted(false);
    setIsVideoEnabled(true);
    setCallDuration(0);
    setIsSpeaking(false);
  };

  // Toggle mute status
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  // Toggle video status
  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsVideoEnabled(!isVideoEnabled);
    }
  };

  // Send message to Donna and get response
  const sendMessageToDonna = async (message: string) => {
    if (!message.trim() || isTyping) return;
    
    setActiveSpeaker('donna');
    setIsTyping(true);
    setDonnaResponse("");
    
    try {
      // Call the Supabase edge function to get Donna's response
      const { data, error } = await supabase.functions.invoke('video-consultation', {
        body: { userMessage: message }
      });
      
      if (error) throw error;
      
      const { response, audioUrl } = data;
      
      // Simulate typing effect
      let i = 0;
      const typingInterval = setInterval(() => {
        if (i < response.length) {
          setDonnaResponse(prev => prev + response.charAt(i));
          i++;
        } else {
          clearInterval(typingInterval);
          setIsTyping(false);
          
          // Play audio if available
          if (audioUrl && donnaAudioRef.current) {
            setIsSpeaking(true);
            donnaAudioRef.current.src = audioUrl;
            donnaAudioRef.current.play();
            
            // Set the active audio and track when it ends
            setAudioPlaying(donnaAudioRef.current);
            donnaAudioRef.current.onended = () => {
              setIsSpeaking(false);
              setActiveSpeaker('user');
            };
          } else {
            // If no audio, switch to user after a delay
            setTimeout(() => {
              setActiveSpeaker('user');
            }, 1000);
          }
        }
      }, 30);
      
    } catch (error) {
      console.error("Error getting response:", error);
      setIsTyping(false);
      setDonnaResponse("I'm sorry, I'm having trouble connecting. Please try again.");
      
      toast({
        title: "Connection Error",
        description: "Could not get a response from Donna. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle user message submission
  const handleMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMessage.trim()) return;
    
    sendMessageToDonna(userMessage);
    setUserMessage("");
  };

  // Clean up resources when component unmounts
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (audioPlaying) {
        audioPlaying.pause();
      }
    };
  }, [audioPlaying]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="relative flex-1 flex flex-col items-center justify-center bg-black p-4">
        {!isCallActive ? (
          // Call start screen
          <div className="max-w-md w-full text-center">
            <div className="mb-8">
              <Bot className="w-20 h-20 text-chat-primary mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-white mb-2">Video Consultation with Donna</h2>
              <p className="text-white/70">
                Get face-to-face assistance from Donna, your immigration AI assistant.
              </p>
            </div>
            
            <Button
              className="bg-chat-primary hover:bg-chat-primary/90 text-white px-8 py-6 rounded-full text-lg font-medium"
              onClick={startCall}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                  <span>Connecting...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  <span>Start Video Call</span>
                </div>
              )}
            </Button>
          </div>
        ) : (
          // Active call interface
          <>
            <div className="absolute inset-0 flex flex-col">
              {/* Call status bar */}
              <div className="bg-black/80 backdrop-blur-sm p-2 px-4 flex items-center justify-between z-10 border-b border-white/10">
                <div className="flex items-center">
                  <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-white/70 text-sm">Live Call</span>
                </div>
                <div className="text-white/70 text-sm">{formatTime(callDuration)}</div>
                <div className="flex items-center">
                  {isSpeaking && (
                    <div className="flex items-center mr-2">
                      <div className="w-1 h-3 bg-chat-primary rounded-full animate-sound-wave-1 mx-0.5"></div>
                      <div className="w-1 h-4 bg-chat-primary rounded-full animate-sound-wave-2 mx-0.5"></div>
                      <div className="w-1 h-3 bg-chat-primary rounded-full animate-sound-wave-1 mx-0.5"></div>
                    </div>
                  )}
                  <span className="text-white/70 text-sm">{activeSpeaker === 'donna' ? 'Donna Speaking' : 'Your Turn'}</span>
                </div>
              </div>
              
              {/* Main video area - Donna or user based on who's speaking */}
              <div className="flex-1 bg-gray-900 flex items-center justify-center overflow-hidden">
                {activeSpeaker === 'donna' ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-radial from-[#1A1F2C] to-black"></div>
                    <div className="relative z-10 max-w-md text-center p-4">
                      <div className={`w-32 h-32 md:w-40 md:h-40 rounded-full bg-chat-primary/20 flex items-center justify-center mx-auto mb-6 border-2 border-chat-primary ${isSpeaking ? 'glow-effect' : ''}`}>
                        <Avatar className="w-full h-full">
                          <AvatarImage src="/lovable-uploads/88cfa39b-e28a-4835-8cd5-227cdfe6a6f8.png" alt="Donna" className="object-cover" />
                          <AvatarFallback>
                            <Bot className="w-16 h-16 md:w-20 md:h-20 text-chat-primary" />
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      
                      <div className="bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10">
                        <p className="text-white text-lg">
                          {donnaResponse}
                          {isTyping && <span className="inline-block ml-1 animate-pulse">|</span>}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center max-w-md">
                      <p className="text-white/70 mb-4 text-lg">Your turn to speak</p>
                      
                      <form onSubmit={handleMessageSubmit} className="w-full">
                        <div className="relative">
                          <input
                            ref={messageInputRef}
                            type="text"
                            value={userMessage}
                            onChange={(e) => setUserMessage(e.target.value)}
                            placeholder="Type your question about immigration..."
                            className="w-full px-4 py-3 rounded-full bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-chat-primary/50 pr-12"
                            autoFocus
                          />
                          <Button 
                            type="submit" 
                            variant="ghost"
                            className="absolute right-1 top-1 h-8 w-8 rounded-full bg-chat-primary/20 text-chat-primary hover:bg-chat-primary/30"
                            disabled={!userMessage.trim() || isTyping}
                          >
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                        </div>
                      </form>
                      
                      <div className="flex space-x-1 justify-center mt-4">
                        <div className="w-2 h-8 bg-chat-primary rounded-full animate-sound-wave-1"></div>
                        <div className="w-2 h-8 bg-chat-primary rounded-full animate-sound-wave-2"></div>
                        <div className="w-2 h-8 bg-chat-primary rounded-full animate-sound-wave-3"></div>
                        <div className="w-2 h-8 bg-chat-primary rounded-full animate-sound-wave-2"></div>
                        <div className="w-2 h-8 bg-chat-primary rounded-full animate-sound-wave-1"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* User video preview */}
              <div className="absolute bottom-20 right-4 w-32 h-24 sm:w-48 sm:h-36 rounded-lg overflow-hidden border-2 border-white/20 shadow-lg">
                {isVideoEnabled ? (
                  <video
                    ref={userVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  ></video>
                ) : (
                  <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                    <User className="w-8 h-8 text-white/50" />
                  </div>
                )}
                
                <div className="absolute top-2 right-2 flex space-x-1">
                  {isMuted && (
                    <div className="bg-red-500 rounded-full p-1">
                      <MicOff className="w-3 h-3 text-white" />
                    </div>
                  )}
                  {!isVideoEnabled && (
                    <div className="bg-red-500 rounded-full p-1">
                      <VideoOff className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Call controls */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                className={`rounded-full w-12 h-12 ${isMuted ? 'bg-red-500 text-white border-red-500' : 'bg-gray-800/80 backdrop-blur-md border-white/20 text-white'}`}
                onClick={toggleMute}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>
              
              <Button
                variant="destructive"
                size="icon"
                className="rounded-full w-14 h-14 bg-red-500 hover:bg-red-600"
                onClick={endCall}
              >
                <PhoneOff className="w-6 h-6" />
              </Button>
              
              <Button
                variant="outline"
                size="icon"
                className={`rounded-full w-12 h-12 ${!isVideoEnabled ? 'bg-red-500 text-white border-red-500' : 'bg-gray-800/80 backdrop-blur-md border-white/20 text-white'}`}
                onClick={toggleVideo}
              >
                {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </Button>
            </div>
            
            {/* Hidden audio element for Donna's speech */}
            <audio ref={donnaAudioRef} className="hidden" />
          </>
        )}
      </div>
    </div>
  );
};
