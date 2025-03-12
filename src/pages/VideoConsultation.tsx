import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, Settings, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DonnaAvatar } from "@/components/DonnaAvatar";
import { supabase } from "@/integrations/supabase/client";

const VideoConsultation = () => {
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [deviceSettings, setDeviceSettings] = useState(false);
  const [userName, setUserName] = useState("Anonymous User");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    // Get user name if available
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
  }, []);

  const toggleCamera = async () => {
    if (cameraOn) {
      // Turn off camera
      if (stream) {
        stream.getTracks().forEach(track => {
          if (track.kind === 'video') {
            track.stop();
          }
        });
      }
      setCameraOn(false);
    } else {
      // Turn on camera
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: micOn,
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setStream(mediaStream);
        setCameraOn(true);
      } catch (error) {
        console.error("Error accessing camera:", error);
      }
    }
  };

  const toggleMic = async () => {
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
      try {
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
      } catch (error) {
        console.error("Error accessing microphone:", error);
      }
    }
  };

  const joinMeeting = () => {
    // Here you would implement the actual join meeting logic
    console.log("Joining meeting with camera:", cameraOn, "and mic:", micOn);
    // For now we'll just alert
    alert("Meeting joined! This is a placeholder for the actual meeting functionality.");
  };

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="container mx-auto px-4 py-8 flex-1 flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-3/5 flex flex-col">
          {/* Video preview area */}
          <div className="relative bg-[#1A1A1A] rounded-lg overflow-hidden h-[400px] md:h-[500px] flex items-center justify-center">
            {cameraOn ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-white/70">
                <CameraOff size={48} className="mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium">Camera is off</h3>
              </div>
            )}
            
            {cameraOn && (
              <div className="absolute bottom-4 left-4 bg-black/50 py-1 px-3 rounded-md text-white">
                {userName}
              </div>
            )}

            {/* Control buttons at bottom */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className={`rounded-full p-3 ${micOn ? 'bg-chat-primary/90 hover:bg-chat-primary' : 'bg-gray-800 hover:bg-gray-700'}`}
                onClick={toggleMic}
              >
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                className={`rounded-full p-3 ${cameraOn ? 'bg-chat-primary/90 hover:bg-chat-primary' : 'bg-gray-800 hover:bg-gray-700'}`}
                onClick={toggleCamera}
              >
                {cameraOn ? <Camera size={20} /> : <CameraOff size={20} />}
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full p-3 bg-gray-800 hover:bg-gray-700"
                onClick={() => setDeviceSettings(!deviceSettings)}
              >
                <Settings size={20} />
              </Button>
            </div>
          </div>

          {/* Device settings (simple version) */}
          {deviceSettings && (
            <div className="mt-4 p-4 bg-gray-900 rounded-lg">
              <h3 className="font-medium text-white mb-3">Device Settings</h3>
              <div className="space-y-3">
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-300">Camera</label>
                  <select className="bg-gray-800 text-white p-2 rounded-md">
                    <option>Default Camera</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-300">Microphone</label>
                  <select className="bg-gray-800 text-white p-2 rounded-md">
                    <option>Default Microphone</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-300">Speaker</label>
                  <select className="bg-gray-800 text-white p-2 rounded-md">
                    <option>Default Speaker</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Join meeting section */}
        <div className="w-full md:w-2/5 flex flex-col">
          <div className="bg-[#121212] p-6 rounded-lg h-full flex flex-col justify-between">
            <div>
              <h2 className="text-3xl font-medium text-white mb-2">Ready to join?</h2>
              <p className="text-gray-400 mb-6 flex items-center gap-2">
                <span>Donna is here</span>
                <DonnaAvatar state="idle" />
              </p>
              
              <div className="py-4">
                <h3 className="text-xl font-medium text-white mb-4">Meeting details</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Video className="text-gray-400" size={20} />
                    <div>
                      <p className="text-gray-300">Video Consultation</p>
                      <p className="text-sm text-gray-500">Meeting ID: {Math.floor(100000000 + Math.random() * 900000000)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-4 mt-8">
              <Button 
                className="w-full py-6 text-lg bg-blue-600 hover:bg-blue-700 rounded-md"
                onClick={joinMeeting}
              >
                Join now
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full py-6 text-lg border-gray-700 bg-transparent text-white hover:bg-gray-800 rounded-md"
              >
                Other ways to join
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="ml-1">
                  <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoConsultation;
