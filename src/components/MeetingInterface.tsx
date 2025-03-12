
import React, { useEffect } from "react";
import { File, Link, Share, Download, Camera, CameraOff, Mic, MicOff } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";

interface MeetingInterfaceProps {
  stream: MediaStream | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  cameraOn: boolean;
  micOn: boolean;
  toggleCamera: () => Promise<void>;
  toggleMic: () => Promise<void>;
  userName: string;
  onEndCall: () => void;
}

const MeetingInterface: React.FC<MeetingInterfaceProps> = ({
  stream,
  videoRef,
  cameraOn,
  micOn,
  toggleCamera,
  toggleMic,
  userName,
  onEndCall,
}) => {
  const documents = [
    { title: "Immigration Form I-765", icon: File, type: "document" },
    { title: "USCIS Official Website", icon: Link, type: "link" },
    { title: "Visa Requirements PDF", icon: File, type: "document" },
    { title: "Embassy Appointment Portal", icon: Link, type: "link" },
  ];

  // Set the video srcObject when component mounts or when stream changes
  useEffect(() => {
    if (videoRef.current && stream && cameraOn) {
      videoRef.current.srcObject = stream;
      
      const playVideo = async () => {
        try {
          await videoRef.current?.play();
          console.log("Meeting video now playing");
        } catch (err) {
          console.error("Error playing meeting video:", err);
        }
      };
      
      playVideo();
    }
  }, [stream, videoRef, cameraOn]);

  return (
    <div className="h-screen bg-gradient-to-b from-[#1A1F2C] to-[#6E59A5]/10 flex overflow-hidden">
      <SidebarProvider defaultOpen={true}>
        <Sidebar>
          <SidebarHeader className="flex items-center gap-2 px-4">
            <Avatar className="h-8 w-8">
              <AvatarImage alt="Donna" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
              <AvatarFallback className="bg-primary text-white">D</AvatarFallback>
            </Avatar>
            <div className="font-medium text-sidebar-foreground">
              Donna's Resources
            </div>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Shared Documents</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {documents.map((doc, index) => (
                    <SidebarMenuItem key={index}>
                      <SidebarMenuButton asChild tooltip={doc.title}>
                        <a href="#" className="flex items-center gap-2">
                          <doc.icon className="h-4 w-4" />
                          <span>{doc.title}</span>
                        </a>
                      </SidebarMenuButton>
                      <div className="absolute right-2 flex">
                        {doc.type === "document" && (
                          <button className="p-1 hover:bg-sidebar-accent rounded-md">
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button className="p-1 hover:bg-sidebar-accent rounded-md">
                          <Share className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col">
          {/* Reduced height video grid container */}
          <div className="flex-1 p-4 flex justify-center items-center">
            <div className="w-full max-w-4xl grid grid-cols-2 gap-4 h-[240px]">
              <div className="relative rounded-lg overflow-hidden bg-black shadow-lg">
                <div className="absolute top-2 left-2 bg-black/40 text-white text-xs py-1 px-2 rounded-md z-10">
                  Joe Carlson
                </div>
                <img 
                  src="/lovable-uploads/1711fef4-2747-44c8-ab21-bcffe80be9d9.png" 
                  alt="Meeting participant" 
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="relative rounded-lg overflow-hidden bg-black shadow-lg">
                <div className="absolute top-2 left-2 bg-black/40 text-white text-xs py-1 px-2 rounded-md z-10">
                  You
                </div>
                {cameraOn ? (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full bg-gray-800">
                    <p className="text-white text-sm">Camera is off</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-black/20 border-t border-white/10">
            <div className="max-w-screen-xl mx-auto">
              <div className="flex items-center mb-4">
                <Avatar className="h-10 w-10 mr-3">
                  <AvatarImage alt="Joe" />
                  <AvatarFallback className="bg-gray-600 text-white">JC</AvatarFallback>
                </Avatar>
                <div className="text-white bg-gray-700/50 p-3 rounded-lg max-w-[80%]">
                  <p>Yep, I took it last night. It all seemed pretty clear, but I did have one or two questions.</p>
                </div>
              </div>
              
              <div className="flex justify-center space-x-4">
                <button 
                  onClick={toggleMic} 
                  className={`rounded-full p-3 flex items-center justify-center ${micOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"}`}
                  style={{ width: "48px", height: "48px" }}
                >
                  {micOn ? (
                    <Mic size={20} className="text-white" />
                  ) : (
                    <MicOff size={20} className="text-white" />
                  )}
                </button>
                
                <button 
                  onClick={toggleCamera} 
                  className={`rounded-full p-3 flex items-center justify-center ${cameraOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"}`}
                  style={{ width: "48px", height: "48px" }}
                >
                  {cameraOn ? (
                    <Camera size={20} className="text-white" />
                  ) : (
                    <CameraOff size={20} className="text-white" />
                  )}
                </button>
                
                <button 
                  onClick={onEndCall}
                  className="rounded-full p-3 flex items-center justify-center bg-red-500 hover:bg-red-600"
                  style={{ width: "48px", height: "48px" }}
                >
                  <span className="text-white font-medium">End</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
};

export default MeetingInterface;
