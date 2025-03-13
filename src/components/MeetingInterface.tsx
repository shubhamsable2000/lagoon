
import React, { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, MoreVertical, Share, MessageSquare, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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

  // Set stream to video element when component mounts or stream changes
  React.useEffect(() => {
    if (localVideoRef && stream && cameraOn) {
      localVideoRef.srcObject = stream;
    }
  }, [localVideoRef, stream, cameraOn]);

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
                <div className="p-4">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-white font-medium">Chat</h3>
                    <Button variant="ghost" size="sm" onClick={() => setChatOpen(false)}>
                      <MoreVertical size={18} />
                    </Button>
                  </div>
                  <div className="flex flex-col space-y-4">
                    <div className="bg-gray-800 p-3 rounded-lg">
                      <div className="text-sm text-gray-400 mb-1">Donna</div>
                      <div className="text-white">Hello! How can I assist you with your immigration questions today?</div>
                    </div>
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
