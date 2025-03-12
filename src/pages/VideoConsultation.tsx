
import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, MoreVertical, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const VideoConsultation = () => {
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [userName, setUserName] = useState("shubham sable");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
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
          }
        }
      } catch (error) {
        console.error("Error fetching user name:", error);
      }
    };
    
    getUserName();

    // Cleanup function to ensure all tracks are stopped when component unmounts
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleCamera = async () => {
    try {
      setIsLoading(true);
      
      if (cameraOn && stream) {
        // Turn off camera
        stream.getTracks().forEach(track => {
          if (track.kind === 'video') {
            track.stop();
          }
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        
        setStream(null);
        setCameraOn(false);
      } else {
        // Turn on camera
        console.log("Requesting camera access...");
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: micOn,
        });
        console.log("Camera access granted", mediaStream);
        
        // Check if stream has video tracks
        const videoTracks = mediaStream.getVideoTracks();
        if (videoTracks.length === 0) {
          throw new Error("No video tracks found in the media stream");
        }
        
        console.log("Video tracks:", videoTracks);
        
        if (videoRef.current) {
          console.log("Setting video source");
          videoRef.current.srcObject = mediaStream;
          
          // Play the video immediately and handle any potential errors
          try {
            await videoRef.current.play();
            console.log("Video is now playing");
          } catch (e) {
            console.error("Error playing video:", e);
            toast.error("Could not play video. Please try again.");
          }
        } else {
          console.error("Video reference is null");
        }
        
        setStream(mediaStream);
        setCameraOn(true);
      }
    } catch (error) {
      console.error("Error toggling camera:", error);
      toast.error(`Camera error: ${error instanceof Error ? error.message : "Unknown error"}`);
      setCameraOn(false);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMic = async () => {
    try {
      if (micOn) {
        // Turn off mic
        if (stream) {
          stream.getTracks().forEach(track => {
            if (track.kind === 'audio') {
              track.stop();
            }
          });
        }
        setMicOn(false);
      } else {
        // Turn on mic
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        
        if (stream) {
          // Add audio tracks to existing stream if we have video already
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

  const joinMeeting = () => {
    console.log("Joining meeting with camera:", cameraOn, "and mic:", micOn);
  };

  return (
    <div className="min-h-screen bg-white flex justify-center items-center p-6">
      <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8">
        {/* Left section - Video preview */}
        <div className="w-full md:w-2/3">
          <div className="rounded-lg overflow-hidden relative bg-[#1a1a1a] h-[400px] md:h-[400px]">
            {/* User name and settings button */}
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10">
              <span className="text-white text-sm">{userName}</span>
              <button className="text-white">
                <MoreVertical size={20} />
              </button>
            </div>
            
            {/* Video element - always present but conditionally visible */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                "w-full h-full object-cover absolute inset-0",
                !cameraOn && "hidden"
              )}
            />
            
            {/* Camera off message */}
            {!cameraOn && (
              <div className="flex items-center justify-center h-full">
                <p className="text-white text-xl">Camera is off</p>
              </div>
            )}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
              </div>
            )}
            
            {/* Controls at bottom */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-3 p-4 z-10">
              <button 
                onClick={toggleMic}
                disabled={isLoading}
                className={cn(
                  "rounded-full p-3 flex items-center justify-center",
                  micOn 
                    ? "bg-gray-700 hover:bg-gray-600" 
                    : "bg-red-500 hover:bg-red-600",
                  isLoading && "opacity-50 cursor-not-allowed"
                )}
                style={{ width: "48px", height: "48px" }}
              >
                {micOn ? <Mic size={20} className="text-white" /> : <MicOff size={20} className="text-white" />}
              </button>
              
              <button 
                onClick={toggleCamera}
                disabled={isLoading}
                className={cn(
                  "rounded-full p-3 flex items-center justify-center",
                  cameraOn 
                    ? "bg-gray-700 hover:bg-gray-600" 
                    : "bg-red-500 hover:bg-red-600",
                  isLoading && "opacity-50 cursor-not-allowed"
                )}
                style={{ width: "48px", height: "48px" }}
              >
                {cameraOn ? <Camera size={20} className="text-white" /> : <CameraOff size={20} className="text-white" />}
              </button>
              
              <button 
                className="rounded-full p-3 flex items-center justify-center bg-gray-700 hover:bg-gray-600"
                style={{ width: "48px", height: "48px" }}
                disabled={isLoading}
              >
                <Video size={20} className="text-white" />
              </button>
            </div>
          </div>
          
          {/* Device selection inputs */}
          <div className="mt-4 flex flex-col md:flex-row items-center gap-2">
            <div className="flex items-center gap-2 text-gray-700">
              <Mic size={16} />
              <select className="bg-transparent border-0 text-gray-700 text-sm focus:outline-none cursor-pointer py-1 px-2">
                <option>MacBook Air Microphone</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2 text-gray-700">
              <Video size={16} />
              <select className="bg-transparent border-0 text-gray-700 text-sm focus:outline-none cursor-pointer py-1 px-2">
                <option>FaceTime HD Camera</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Right section - Join options */}
        <div className="w-full md:w-1/3 flex flex-col items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-medium text-gray-800">Ready to join?</h2>
            
            {/* Donna is in the call indicator */}
            <div className="bg-white rounded-md shadow-sm border border-gray-200 p-4 mx-auto mt-4">
              <div className="flex items-center space-x-3">
                <Avatar className="h-12 w-12 bg-green-600">
                  <AvatarImage src="/lovable-uploads/7cf02e89-ce13-4912-aad3-16d5b981bf33.png" alt="Donna" />
                  <AvatarFallback className="bg-primary text-white text-lg">D</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className="text-md font-medium text-gray-800">Donna is in this call</p>
                </div>
              </div>
            </div>
            
            <div className="pt-6">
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
  );
};

export default VideoConsultation;
