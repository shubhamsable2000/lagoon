
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { 
  Mic, MicOff, Phone, PhoneOff, 
  LayoutPanelTop, MessageSquare, Bot
} from "lucide-react";

export const VideoInterface = () => {
  const { toast } = useToast();
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<'user' | 'donna'>('donna');
  const [donnaResponse, setDonnaResponse] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const userVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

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
        
        // Simulate Donna's initial greeting
        setTimeout(() => {
          setActiveSpeaker('donna');
          simulateDonnaResponse("Hi there! I'm Donna, your AI immigration assistant. How can I help you today?");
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
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    
    setIsCallActive(false);
    setDonnaResponse("");
    setIsMuted(false);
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

  // Simulate Donna responding to user
  const simulateDonnaResponse = (text: string) => {
    setIsTyping(true);
    setDonnaResponse("");
    
    // Simulate typing effect
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDonnaResponse(prev => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(typingInterval);
        setIsTyping(false);
        
        // Simulate user's turn after Donna finishes
        setTimeout(() => {
          setActiveSpeaker('user');
        }, 1000);
      }
    }, 30);
  };

  // Clean up resources when component unmounts
  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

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
              {/* Main video area - Donna or user based on who's speaking */}
              <div className="flex-1 bg-gray-900 flex items-center justify-center overflow-hidden">
                {activeSpeaker === 'donna' ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-radial from-[#1A1F2C] to-black"></div>
                    <div className="relative z-10 max-w-md text-center">
                      <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-chat-primary/20 flex items-center justify-center mx-auto mb-6 border-2 border-chat-primary">
                        <Bot className="w-16 h-16 md:w-20 md:h-20 text-chat-primary" />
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
                    <div className="text-center">
                      <p className="text-white/70 mb-2">Your turn to speak</p>
                      <div className="flex space-x-1 justify-center">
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
              <div className="absolute bottom-4 right-4 w-32 h-24 sm:w-48 sm:h-36 rounded-lg overflow-hidden border-2 border-white/20 shadow-lg">
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                ></video>
                
                {isMuted && (
                  <div className="absolute top-2 right-2 bg-red-500 rounded-full p-1">
                    <MicOff className="w-3 h-3 text-white" />
                  </div>
                )}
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
                className="rounded-full w-12 h-12 bg-gray-800/80 backdrop-blur-md border-white/20 text-white"
                onClick={() => setActiveSpeaker(activeSpeaker === 'donna' ? 'user' : 'donna')}
              >
                {activeSpeaker === 'donna' ? (
                  <MessageSquare className="w-5 h-5" />
                ) : (
                  <LayoutPanelTop className="w-5 h-5" />
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
