import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, MoreVertical, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import MeetingInterface from "@/components/MeetingInterface";
import VoiceAgentConnection from "@/components/VoiceAgentConnection";

interface AudioContextConstructor {
  new (options?: AudioContextOptions): AudioContext;
}

declare global {
  interface Window {
    webkitAudioContext: AudioContextConstructor;
  }
}

const VideoConsultation = () => {
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [userName, setUserName] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [inMeeting, setInMeeting] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [donnaMessage, setDonnaMessage] = useState<string>("");
  const [showDonnaMessage, setShowDonnaMessage] = useState<boolean>(false);
  const [donnaConnectionError, setDonnaConnectionError] = useState<string | null>(null);
  const messageTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const voiceAgentRef = useRef<any>(null);
  const [audioInitialized, setAudioInitialized] = useState(false);
  
  useEffect(() => {
    const initAudio = async () => {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const initAudioContext = new AudioContextClass({ sampleRate: 24000 });
        console.log("Audio context initialized with sample rate:", initAudioContext.sampleRate);
        
        const silentBuffer = initAudioContext.createBuffer(1, 1, 22050);
        const source = initAudioContext.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(initAudioContext.destination);
        
        const userInteractionHandler = () => {
          if (initAudioContext.state === 'suspended') {
            initAudioContext.resume().then(() => {
              console.log("Audio context resumed successfully");
              setAudioInitialized(true);
            }).catch(console.error);
          } else {
            setAudioInitialized(true);
          }
          
          source.start();
          console.log("Silent audio started to unlock audio context");
          
          ['click', 'touchstart', 'keydown'].forEach(event => {
            document.removeEventListener(event, userInteractionHandler);
          });
        };
        
        ['click', 'touchstart', 'keydown'].forEach(event => {
          document.addEventListener(event, userInteractionHandler, { once: true });
        });
        
        if (initAudioContext.state === 'running') {
          console.log("Audio context already running");
          setAudioInitialized(true);
        }
      } catch (error) {
        console.error("Error initializing audio context:", error);
        toast.error("Audio initialization failed. Please reload the page.");
      }
    };
    
    const getUserName = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("name")
            .eq("id", data.session.user.id)
            .single();
          if (profileData?.name) {
            setUserName(profileData.name);
          } else {
            setUserName("Guest User");
          }
        }
      } catch (error) {
        console.error("Error fetching user name:", error);
        setUserName("Guest User");
      }
    };
    
    getUserName();
    initAudio();
    
    return () => {
      if (stream) {
        console.log("Cleanup: Stopping all tracks in stream");
        stream.getTracks().forEach(track => track.stop());
      }
      
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && stream && cameraOn && !inMeeting) {
      console.log("Setting video source object to videoRef:", videoRef.current);
      
      try {
        videoRef.current.srcObject = stream;
        setVideoError(null);
        
        videoRef.current.onloadedmetadata = () => {
          console.log("Video metadata loaded, attempting to play");
          if (videoRef.current) {
            videoRef.current.play().catch(e => {
              console.error("Error playing video:", e);
              setVideoError(`Could not play video: ${e.message}`);
              toast.error("Could not play video. Please try again.");
            });
          } else {
            console.error("Video reference is null");
            setVideoError("Video element not found");
          }
        };
      } catch (err) {
        console.error("Error setting video source:", err);
        setVideoError(`Error setting video: ${err instanceof Error ? err.message : "Unknown error"}`);
      }
    } else if (!stream && cameraOn && !inMeeting) {
      console.log("Stream is null but camera is on - possible initialization issue");
    } else if (!videoRef.current && cameraOn && !inMeeting) {
      console.error("Video reference is null when trying to set stream");
      setVideoError("Video element not found");
    }
  }, [stream, videoRef, cameraOn, inMeeting]);

  useEffect(() => {
    return () => {
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  const toggleCamera = async () => {
    try {
      setIsLoading(true);
      setVideoError(null);
      
      if (cameraOn && stream) {
        console.log("Turning camera off");
        stream.getTracks().forEach(track => {
          if (track.kind === 'video') {
            console.log("Stopping video track:", track.label);
            track.stop();
          }
        });
        setCameraOn(false);
      } else {
        console.log("Requesting camera access...");
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: micOn
        });
        console.log("Camera access granted", mediaStream);

        const videoTracks = mediaStream.getVideoTracks();
        if (videoTracks.length === 0) {
          throw new Error("No video tracks found in the media stream");
        }
        console.log("Video tracks:", videoTracks.map(t => t.label));
        
        setStream(mediaStream);
        setCameraOn(true);
      }
    } catch (error) {
      console.error("Error toggling camera:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setVideoError(`Camera error: ${errorMessage}`);
      toast.error(`Camera error: ${errorMessage}`);
      setCameraOn(false);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMic = async () => {
    try {
      if (micOn) {
        if (stream) {
          stream.getTracks().forEach(track => {
            if (track.kind === 'audio') {
              track.stop();
            }
          });
        }
        setMicOn(false);
      } else {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
        
        console.log("Microphone access granted");
        
        if (stream) {
          audioStream.getAudioTracks().forEach(track => {
            stream.addTrack(track);
          });
        } else {
          setStream(audioStream);
        }
        
        setMicOn(true);
      }
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast.error("Could not access microphone. Please check permissions.");
    }
  };

  const handleVoiceAgentMessage = (message: string) => {
    console.log("Received voice agent message:", message);
    
    if (!message || message.trim() === '') {
      console.warn("Received empty message from voice agent");
      return;
    }
    
    if (message === "Listening..." || message === "Processing...") {
      return;
    }
    
    setDonnaMessage(message);
    setShowDonnaMessage(true);
    
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
    
    messageTimeoutRef.current = setTimeout(() => {
      setShowDonnaMessage(false);
    }, 8000);
  };

  const handleVoiceAgentError = (error: string) => {
    console.error("Voice agent error:", error);
    setDonnaConnectionError(error);
    toast.error(`Voice agent error: ${error}`);
  };

  const joinMeeting = () => {
    console.log("Joining meeting with camera:", cameraOn, "and mic:", micOn);
    
    if (!audioInitialized) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const initAudioContext = new AudioContextClass({ sampleRate: 24000 });
        console.log("Audio context initialized before joining meeting, sample rate:", initAudioContext.sampleRate);
        
        const silentBuffer = initAudioContext.createBuffer(1, 1, 22050);
        const source = initAudioContext.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(initAudioContext.destination);
        
        source.start();
        setAudioInitialized(true);
      } catch (error) {
        console.error("Error initializing audio context before joining:", error);
        toast.error("Audio initialization failed. Voice features may not work.");
      }
    }
    
    setInMeeting(true);
    toast.success("You've joined the meeting!");
    
    setDonnaConnectionError(null);
  };

  const endCall = () => {
    setInMeeting(false);
    setDonnaMessage("");
    setShowDonnaMessage(false);
    setDonnaConnectionError(null);
    
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
      messageTimeoutRef.current = null;
    }
    
    toast.info("Call ended");
  };

  if (inMeeting) {
    return (
      <div className="relative h-screen">
        <MeetingInterface
          stream={stream}
          userName={userName || "Guest User"}
          onEndCall={endCall}
          micOn={micOn}
          cameraOn={cameraOn}
          toggleMic={toggleMic}
          toggleCamera={toggleCamera}
        />
        <VoiceAgentConnection
          ref={voiceAgentRef}
          onMessage={handleVoiceAgentMessage}
          onError={handleVoiceAgentError}
          userName={userName}
          isActive={inMeeting}
        />
        
        {donnaConnectionError && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white p-2 rounded-md shadow-lg z-50">
            <p>Donna connection error: {donnaConnectionError}</p>
          </div>
        )}
        
        {showDonnaMessage && (
          <div className="absolute bottom-28 left-4 max-w-sm bg-white/90 dark:bg-gray-800/90 p-4 rounded-lg shadow-lg z-50 border border-primary/20">
            <div className="flex items-start gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage alt="Donna" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                <AvatarFallback>D</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">Donna</p>
                <p className="text-sm mt-1">{donnaMessage}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <AppHeader />
      <div className="min-h-screen bg-gradient-to-b from-[#1A1F2C] to-[#6E59A5]/10 flex justify-center items-center p-6 pt-16">
        <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8">
          <div className="w-full md:w-2/3">
            <div className="rounded-lg overflow-hidden relative bg-[#1a1a1a] h-[400px] md:h-[400px] border border-white/10 shadow-lg">
              <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
                <span className="text-white text-sm">{userName}</span>
                <button className="text-white">
                  <MoreVertical size={20} />
                </button>
              </div>
              
              <div className="w-full h-full relative">
                {cameraOn && !videoError ? (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-white text-xl">
                      {videoError || "Camera is off"}
                    </p>
                  </div>
                )}
                
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                      <p className="text-white text-sm">Setting up camera...</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-3 p-4 z-10">
                <button 
                  onClick={toggleMic} 
                  disabled={isLoading} 
                  className={cn(
                    "rounded-full p-3 flex items-center justify-center", 
                    micOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600", 
                    isLoading && "opacity-50 cursor-not-allowed"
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
                  disabled={isLoading} 
                  className={cn(
                    "rounded-full p-3 flex items-center justify-center", 
                    cameraOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600", 
                    isLoading && "opacity-50 cursor-not-allowed"
                  )} 
                  style={{
                    width: "48px",
                    height: "48px"
                  }}
                >
                  {cameraOn ? <Camera size={20} className="text-white" /> : <CameraOff size={20} className="text-white" />}
                </button>
                
                <button 
                  className="rounded-full p-3 flex items-center justify-center bg-gray-700 hover:bg-gray-600" 
                  style={{
                    width: "48px",
                    height: "48px"
                  }} 
                  disabled={isLoading}
                >
                  <Video size={20} className="text-white" />
                </button>
              </div>
            </div>
            
            <div className="mt-4 flex flex-col md:flex-row items-center gap-2">
              <div className="flex items-center gap-2 text-white/80">
                <Mic size={16} />
                <select className="bg-transparent border-0 text-white/80 text-sm focus:outline-none cursor-pointer py-1 px-2">
                  <option>MacBook Air Microphone</option>
                </select>
              </div>
              <div className="flex items-center gap-2 text-white/80">
                <Video size={16} />
                <select className="bg-transparent border-0 text-white/80 text-sm focus:outline-none cursor-pointer py-1 px-2">
                  <option>FaceTime HD Camera</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="w-full md:w-1/3 flex flex-col items-center justify-center">
            <div className="text-center space-y-6">
              <h2 className="text-3xl font-medium text-white">Ready to join?</h2>
              <div className="flex flex-col items-center justify-center py-4">
                <Avatar className="h-12 w-12 mb-3">
                  <AvatarImage alt="Donna" className="object-scale-down" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                  <AvatarFallback className="bg-primary text-white text-xl">D</AvatarFallback>
                </Avatar>
                <p className="text-gray-400 font-medium text-lg">Donna is in this call</p>
                <p className="text-gray-500 text-sm mt-2">Powered by Eleven Labs voice technology</p>
              </div>
              <div>
                <Button 
                  className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 rounded-full" 
                  onClick={joinMeeting} 
                  disabled={isLoading}
                >
                  Join now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default VideoConsultation;
