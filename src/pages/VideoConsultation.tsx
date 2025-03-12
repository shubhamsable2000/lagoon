import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, MoreVertical, Video, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import MeetingInterface from "@/components/MeetingInterface";

const VideoConsultation = () => {
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [userName, setUserName] = useState("shubham sable");
  const videoRef = useRef<HTMLVideoElement>(null);
  const meetingVideoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInMeeting, setIsInMeeting] = useState(false);

  useEffect(() => {
    const getUserName = async () => {
      try {
        const {
          data
        } = await supabase.auth.getSession();
        if (data.session?.user) {
          const {
            data: profileData
          } = await supabase.from("profiles").select("name").eq("id", data.session.user.id).single();
          if (profileData?.name) {
            setUserName(profileData.name);
          }
        }
      } catch (error) {
        console.error("Error fetching user name:", error);
      }
    };
    getUserName();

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
        stream.getTracks().forEach(track => {
          if (track.kind === 'video') {
            track.stop();
          }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        if (meetingVideoRef.current) {
          meetingVideoRef.current.srcObject = null;
        }
        setStream(null);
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
        
        console.log("Video tracks:", videoTracks);
        const activeVideoRef = isInMeeting ? meetingVideoRef : videoRef;
        
        if (activeVideoRef.current) {
          console.log("Setting video source");
          activeVideoRef.current.srcObject = mediaStream;
          try {
            await activeVideoRef.current.play();
            console.log("Video is now playing");
          } catch (e) {
            console.error("Error playing video:", e);
            toast.error("Could not play video. Please try again.");
          }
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
          audio: true
        });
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

  const joinMeeting = () => {
    console.log("Joining meeting with camera:", cameraOn, "and mic:", micOn);
    
    if (cameraOn && stream) {
      console.log("Transferring stream to meeting interface");
      if (meetingVideoRef.current) {
        meetingVideoRef.current.srcObject = stream;
      }
    }
    
    setIsInMeeting(true);
  };

  const endMeeting = () => {
    setIsInMeeting(false);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraOn(false);
    setMicOn(false);
  };

  if (isInMeeting) {
    return (
      <MeetingInterface
        stream={stream}
        videoRef={meetingVideoRef}
        cameraOn={cameraOn}
        micOn={micOn}
        toggleCamera={toggleCamera}
        toggleMic={toggleMic}
        userName={userName}
        onEndCall={endMeeting}
      />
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
              <video ref={videoRef} autoPlay playsInline muted className={cn("w-full h-full object-cover absolute inset-0", !cameraOn && "hidden")} />
              {!cameraOn && <div className="flex items-center justify-center h-full">
                  <p className="text-white text-xl">Camera is off</p>
                </div>}
              {isLoading && <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                </div>}
              <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-3 p-4 z-10">
                <button onClick={toggleMic} disabled={isLoading} className={cn("rounded-full p-3 flex items-center justify-center", micOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600", isLoading && "opacity-50 cursor-not-allowed")} style={{
                width: "48px",
                height: "48px"
              }}>
                  {micOn ? <Mic size={20} className="text-white" /> : <MicOff size={20} className="text-white" />}
                </button>
                <button onClick={toggleCamera} disabled={isLoading} className={cn("rounded-full p-3 flex items-center justify-center", cameraOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600", isLoading && "opacity-50 cursor-not-allowed")} style={{
                width: "48px",
                height: "48px"
              }}>
                  {cameraOn ? <Camera size={20} className="text-white" /> : <CameraOff size={20} className="text-white" />}
                </button>
                <button className="rounded-full p-3 flex items-center justify-center bg-gray-700 hover:bg-gray-600" style={{
                width: "48px",
                height: "48px"
              }} disabled={isLoading}>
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
              </div>
              <div>
                <Button className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 rounded-full" onClick={joinMeeting} disabled={isLoading}>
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
