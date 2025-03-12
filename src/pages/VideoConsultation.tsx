
import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, MoreVertical, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase, saveUserVoiceId, getUserVoiceId } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Skeleton } from "@/components/ui/skeleton";
import MeetingInterface from "@/components/MeetingInterface";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const VideoConsultation = () => {
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(true); // Default to microphone ON 
  const [userName, setUserName] = useState("User");
  const [voiceId, setVoiceId] = useState("EXAVITQu4vr4xnSDxMaL"); // Default voice ID
  const [agentId, setAgentId] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [inMeeting, setInMeeting] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const micInitialized = useRef(false);

  useEffect(() => {
    const initUser = async () => {
      try {
        // Get user name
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
        
        // Get saved voice ID
        const savedVoiceId = await getUserVoiceId();
        if (savedVoiceId) {
          setVoiceId(savedVoiceId);
          console.log("Loaded saved voice ID:", savedVoiceId);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    
    initUser();
    
    // Automatically turn on microphone on page load if not already done
    if (!micInitialized.current) {
      toggleMic().then(() => {
        micInitialized.current = true;
        console.log("Microphone initialized automatically on page load");
      }).catch(error => {
        console.error("Error turning on mic automatically:", error);
        // Try again after a delay
        setTimeout(() => {
          if (!micInitialized.current) {
            toggleMic().then(() => {
              micInitialized.current = true;
              console.log("Microphone initialized on second attempt");
            }).catch(err => {
              console.error("Failed to initialize microphone on second attempt:", err);
            });
          }
        }, 2000);
      });
    }

    return () => {
      if (stream) {
        console.log("Cleanup: Stopping all tracks in stream");
        stream.getTracks().forEach(track => track.stop());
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
        try {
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
        } catch (mediaError) {
          console.error("Media error:", mediaError);
          toast.error(`Could not access camera: ${mediaError.message || 'Unknown error'}`);
          throw mediaError;
        }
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
      if (micOn && stream) {
        // Turn microphone off
        console.log("Turning microphone off");
        stream.getTracks().forEach(track => {
          if (track.kind === 'audio') {
            console.log("Stopping audio track:", track.label);
            track.stop();
          }
        });
        setMicOn(false);
      } else {
        // Turn microphone on
        console.log("Requesting microphone access...");
        
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });
        
        console.log("Microphone access granted:", 
          audioStream.getAudioTracks().map(t => t.label).join(', '));
          
        if (stream) {
          // Add audio tracks to existing stream
          const existingAudioTracks = stream.getAudioTracks();
          if (existingAudioTracks.length > 0) {
            console.log("Removing existing audio tracks first");
            existingAudioTracks.forEach(track => {
              stream.removeTrack(track);
              track.stop();
            });
          }
          
          // Add new audio tracks
          audioStream.getAudioTracks().forEach(track => {
            console.log("Adding audio track to existing stream:", track.label);
            stream.addTrack(track);
          });
        } else {
          // Create new stream with only audio
          console.log("Creating new stream with only audio");
          setStream(audioStream);
        }
        
        setMicOn(true);
        toast.success("Microphone is now on");
      }
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast.error("Could not access microphone. Please check permissions.");
      setMicOn(false);
    }
  };

  const handleVoiceIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVoiceId(e.target.value);
  };
  
  const handleAgentIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAgentId(e.target.value);
  };
  
  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(e.target.value);
  };
  
  const saveVoiceIdToProfile = async () => {
    try {
      setIsLoading(true);
      const result = await saveUserVoiceId(voiceId);
      if (result) {
        toast.success("Voice ID saved to your profile!");
      } else {
        toast.error("Could not save voice ID to profile.");
      }
    } catch (error) {
      console.error("Error saving voice ID:", error);
      toast.error("Could not save voice ID. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const joinMeeting = () => {
    console.log("Joining meeting with camera:", cameraOn, "and mic:", micOn, "and voice ID:", voiceId);
    
    // Save voice ID to profile
    saveUserVoiceId(voiceId).then(result => {
      if (result) {
        console.log("Voice ID saved successfully");
      } else {
        console.error("Failed to save voice ID");
      }
    });
    
    // Make sure microphone is on when joining the meeting
    if (!micOn) {
      toggleMic().then(() => {
        console.log("Microphone turned on before joining meeting");
      }).catch(error => {
        console.error("Error turning on microphone before joining meeting:", error);
      });
    } else {
      console.log("Microphone is already on before joining meeting");
    }
    
    setInMeeting(true);
    toast.success("You've joined the meeting!");
  };

  const endCall = () => {
    setInMeeting(false);
    toast.info("Call ended");
  };

  if (inMeeting) {
    return (
      <MeetingInterface
        stream={stream}
        userName={userName}
        onEndCall={endCall}
        micOn={micOn}
        cameraOn={cameraOn}
        toggleMic={toggleMic}
        toggleCamera={toggleCamera}
        voiceId={voiceId}
        agentId={agentId}
        apiKey={apiKey}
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
              
              <Button 
                variant="ghost" 
                className="text-white/80 text-sm"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                {showAdvanced ? "Hide Advanced Settings" : "Show Advanced Settings"}
              </Button>
            </div>
            
            {showAdvanced && (
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-white/10">
                <h3 className="text-white font-medium mb-3">ElevenLabs Settings</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="voiceId" className="text-white/80">Voice ID</Label>
                    <Input 
                      id="voiceId" 
                      value={voiceId} 
                      onChange={handleVoiceIdChange}
                      className="bg-gray-700 border-gray-600 text-white" 
                      placeholder="Enter ElevenLabs Voice ID"
                    />
                    <p className="text-xs text-gray-400 mt-1">Default: EXAVITQu4vr4xnSDxMaL (Sarah voice)</p>
                  </div>
                  
                  <div>
                    <Label htmlFor="agentId" className="text-white/80">Agent ID (Optional)</Label>
                    <Input 
                      id="agentId" 
                      value={agentId} 
                      onChange={handleAgentIdChange}
                      className="bg-gray-700 border-gray-600 text-white" 
                      placeholder="Enter ElevenLabs Agent ID (optional)"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="apiKey" className="text-white/80">API Key (Optional)</Label>
                    <Input 
                      id="apiKey" 
                      value={apiKey} 
                      onChange={handleApiKeyChange}
                      className="bg-gray-700 border-gray-600 text-white" 
                      placeholder="Enter ElevenLabs API Key (optional)"
                      type="password"
                    />
                  </div>
                  
                  <Button 
                    onClick={saveVoiceIdToProfile} 
                    variant="secondary" 
                    size="sm"
                  >
                    Save Settings
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          <div className="w-full md:w-1/3 flex flex-col items-center justify-center">
            <div className="text-center space-y-6 w-full">
              <h2 className="text-3xl font-medium text-white">Ready to join?</h2>
              <div className="flex flex-col items-center justify-center py-4">
                <Avatar className="h-12 w-12 mb-3">
                  <AvatarImage alt="Donna" className="object-scale-down" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                  <AvatarFallback className="bg-primary text-white text-xl">D</AvatarFallback>
                </Avatar>
                <p className="text-gray-400 font-medium text-lg">Donna is in this call</p>
              </div>
              
              <div className="space-y-3 w-full">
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
