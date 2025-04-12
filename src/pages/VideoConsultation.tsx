import React, { useState, useEffect, useRef } from "react";
import { Camera, CameraOff, Mic, MicOff, MoreVertical, Video, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Skeleton } from "@/components/ui/skeleton";
import RoadmapGenerator from "@/components/RoadmapGenerator";

const VideoConsultation = () => {
  const [userName, setUserName] = useState("shubham sable");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [inMeeting, setInMeeting] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const [aiThoughts, setAiThoughts] = useState<string[]>([]);
  const [currentQuery, setCurrentQuery] = useState("");
  const [processingStage, setProcessingStage] = useState<"listening" | "analyzing" | "creating" | "complete">("listening");
  const [visaType, setVisaType] = useState<string | null>(null);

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
    setInMeeting(true);
    toast.success("You've joined the consultation with Donna!");
    
    setTimeout(() => {
      simulateDonnaInteraction();
    }, 2000);
  };

  const endCall = () => {
    setInMeeting(false);
    setShowRoadmap(false);
    setAiThoughts([]);
    setCurrentQuery("");
    setProcessingStage("listening");
    setVisaType(null);
    toast.info("Call ended");
  };

  const simulateDonnaInteraction = () => {
    const donnaGreeting = "Hi there! I'm Donna, your AI immigration assistant. How can I help you today?";
    toast.info(donnaGreeting, { duration: 4000 });
  };

  const handleUserQuery = (query: string) => {
    if (!query) return;
    
    setCurrentQuery(query);
    
    if (query.toLowerCase().includes("roadmap") && query.toLowerCase().includes("o-1")) {
      setVisaType("O-1");
      processO1VisaRequest();
    } else if (query.toLowerCase().includes("roadmap") && query.toLowerCase().includes("h-1b")) {
      setVisaType("H-1B");
      processH1BVisaRequest();
    } else {
      processGenericQuery(query);
    }
  };

  const processO1VisaRequest = () => {
    setProcessingStage("analyzing");
    setAiThoughts([
      "Query detected: O-1 visa roadmap request",
      "Analyzing O-1 visa requirements from USCIS guidelines...",
      "Checking eligibility criteria for extraordinary ability visa...",
    ]);

    setTimeout(() => {
      setAiThoughts(prev => [...prev, 
        "User needs to demonstrate extraordinary ability in sciences, arts, education, business, or athletics",
        "Gathering information on documentation requirements...",
        "Determining application timeline and process steps..."
      ]);
      
      setProcessingStage("creating");
      
      setTimeout(() => {
        setAiThoughts(prev => [...prev, 
          "Creating personalized O-1 visa roadmap...",
          "Generating visual representation of the application process...",
          "Finalizing timeline estimates based on current USCIS processing times..."
        ]);
        
        setTimeout(() => {
          setProcessingStage("complete");
          setShowRoadmap(true);
          toast.success("Your personalized O-1 visa roadmap is ready!");
        }, 3000);
      }, 3000);
    }, 4000);
  };

  const processH1BVisaRequest = () => {
    setProcessingStage("analyzing");
    setAiThoughts([
      "Query detected: H-1B visa roadmap request",
      "Analyzing H-1B visa requirements and annual quota system...",
      "Checking employer sponsorship requirements..."
    ]);

    setTimeout(() => {
      setAiThoughts(prev => [...prev, 
        "H-1B requires specialty occupation with bachelor's degree or equivalent",
        "Evaluating annual lottery and filing periods...",
        "Gathering information on Labor Condition Application requirements..."
      ]);
      
      setProcessingStage("creating");
      
      setTimeout(() => {
        setAiThoughts(prev => [...prev, 
          "Creating personalized H-1B visa roadmap...",
          "Accounting for lottery timelines and caps...",
          "Generating visual representation of application process..."
        ]);
        
        setTimeout(() => {
          setProcessingStage("complete");
          setShowRoadmap(true);
          toast.success("Your personalized H-1B visa roadmap is ready!");
        }, 3000);
      }, 3000);
    }, 4000);
  };

  const processGenericQuery = (query: string) => {
    setProcessingStage("analyzing");
    setAiThoughts([
      `Query received: "${query}"`,
      "Processing query intent...",
      "Searching immigration knowledge base..."
    ]);

    setTimeout(() => {
      setAiThoughts(prev => [...prev, 
        "No specific visa type detected. Please specify which visa type you're interested in.",
        "I can provide detailed roadmaps for: O-1, H-1B, L-1, EB-1, EB-2, etc.",
        "Waiting for clarification..."
      ]);
      
      setProcessingStage("listening");
    }, 3000);
  };

  const downloadRoadmap = () => {
    toast.success("Roadmap downloaded successfully!");
  };

  if (inMeeting) {
    return (
      <div className="min-h-screen bg-black">
        <AppHeader />
        <div className="pt-16 p-4 lg:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 max-w-7xl mx-auto">
            <div className="bg-gray-900 rounded-lg overflow-hidden border border-white/10">
              <div className="text-white px-4 py-3 border-b border-white/10 flex justify-between items-center">
                <h3 className="font-medium">Video Consultation</h3>
                <span className="text-xs bg-green-500 px-2 py-1 rounded-full">Live</span>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
                  <div className="flex items-center justify-center h-full">
                    <Avatar className="h-24 w-24 md:h-32 md:w-32">
                      <AvatarImage alt="Donna" src="/lovable-uploads/4f53b236-7b3f-403b-a5e9-318654f746ab.jpg" />
                      <AvatarFallback className="bg-primary text-white text-4xl">D</AvatarFallback>
                    </Avatar>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-xs">
                    Donna (AI Assistant)
                  </div>
                </div>
                
                <div className="relative bg-gray-800 rounded-lg overflow-hidden aspect-video">
                  {cameraOn ? (
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      muted 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Avatar className="h-24 w-24">
                        <AvatarFallback className="bg-gray-700 text-4xl">{userName.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-white text-xs flex items-center">
                    <span>{userName} (You)</span>
                    {!micOn && <MicOff size={12} className="ml-1" />}
                  </div>
                </div>
                
                <div className="flex justify-center space-x-2 pt-2">
                  <button 
                    onClick={toggleMic} 
                    className={cn(
                      "rounded-full p-2 flex items-center justify-center", 
                      micOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"
                    )} 
                  >
                    {micOn ? <Mic size={18} className="text-white" /> : <MicOff size={18} className="text-white" />}
                  </button>
                  
                  <button 
                    onClick={toggleCamera} 
                    className={cn(
                      "rounded-full p-2 flex items-center justify-center", 
                      cameraOn ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"
                    )} 
                  >
                    {cameraOn ? <Camera size={18} className="text-white" /> : <CameraOff size={18} className="text-white" />}
                  </button>
                  
                  <button 
                    onClick={endCall}
                    className="rounded-full p-2 flex items-center justify-center bg-red-500 hover:bg-red-600"
                  >
                    <MicOff size={18} className="text-white" />
                  </button>
                </div>

                <div className="space-y-2 pt-2">
                  <h4 className="text-white text-sm font-medium">Try asking:</h4>
                  <div className="grid grid-cols-1 gap-2">
                    <Button 
                      variant="outline" 
                      className="justify-start text-left text-xs border-white/10 bg-gray-800 hover:bg-gray-700"
                      onClick={() => handleUserQuery("Can you give me a roadmap for O-1 visa?")}
                    >
                      Can you give me a roadmap for O-1 visa?
                    </Button>
                    <Button 
                      variant="outline" 
                      className="justify-start text-left text-xs border-white/10 bg-gray-800 hover:bg-gray-700"
                      onClick={() => handleUserQuery("I need help with H-1B visa roadmap")}
                    >
                      I need help with H-1B visa roadmap
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900 rounded-lg overflow-hidden border border-white/10">
              <div className="text-white px-4 py-3 border-b border-white/10 flex justify-between items-center">
                <h3 className="font-medium">Donna's Thought Process</h3>
                <div className="flex items-center">
                  {processingStage === "analyzing" && (
                    <span className="text-xs bg-blue-500 px-2 py-1 rounded-full flex items-center">
                      <span className="animate-pulse mr-1">•</span> Analyzing
                    </span>
                  )}
                  {processingStage === "creating" && (
                    <span className="text-xs bg-yellow-500 px-2 py-1 rounded-full flex items-center">
                      <span className="animate-pulse mr-1">•</span> Creating
                    </span>
                  )}
                  {processingStage === "complete" && (
                    <span className="text-xs bg-green-500 px-2 py-1 rounded-full flex items-center">
                      <span className="mr-1">✓</span> Complete
                    </span>
                  )}
                </div>
              </div>
              
              <div className="p-4 h-[600px] overflow-y-auto">
                {currentQuery && (
                  <div className="mb-4">
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                      <h4 className="text-blue-400 text-sm font-medium mb-1">User Query:</h4>
                      <p className="text-white">{currentQuery}</p>
                    </div>
                  </div>
                )}
                
                <div className="space-y-3">
                  {aiThoughts.length > 0 ? (
                    aiThoughts.map((thought, index) => (
                      <div 
                        key={index} 
                        className={`bg-gray-800 rounded-lg p-3 transition-all ${
                          index === aiThoughts.length - 1 ? 'animate-fade-in' : ''
                        }`}
                      >
                        <p className="text-white text-sm">{thought}</p>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[400px] text-center">
                      <div className="text-gray-400 mb-2">
                        <MoreVertical size={40} strokeWidth={1} />
                      </div>
                      <h3 className="text-white text-lg font-medium mb-2">Ask me a question</h3>
                      <p className="text-gray-400 text-sm max-w-xs">
                        I'll help you understand visa requirements and create personalized roadmaps
                      </p>
                    </div>
                  )}
                  
                  {(processingStage === "analyzing" || processingStage === "creating") && (
                    <div className="bg-gray-800 rounded-lg p-4 animate-pulse">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900 rounded-lg overflow-hidden border border-white/10">
              <div className="text-white px-4 py-3 border-b border-white/10 flex justify-between items-center">
                <h3 className="font-medium">
                  {visaType ? `${visaType} Visa Roadmap` : "Your Personalized Roadmap"}
                </h3>
                {showRoadmap && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-xs border-white/10 bg-gray-800 hover:bg-gray-700"
                    onClick={downloadRoadmap}
                  >
                    <Download size={14} className="mr-1" /> Download
                  </Button>
                )}
              </div>
              
              <div className="p-4 h-[600px] overflow-y-auto">
                {showRoadmap ? (
                  <RoadmapGenerator visaType={visaType || "O-1"} />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="text-gray-400 mb-4">
                      <img 
                        src="/lovable-uploads/62d14bd5-a782-4d6b-86b4-00e660cc14b9.png" 
                        alt="Roadmap preview" 
                        className="w-48 h-48 object-contain opacity-30"
                      />
                    </div>
                    <h3 className="text-white text-lg font-medium mb-2">Visa Roadmap Visualizer</h3>
                    <p className="text-gray-400 text-sm max-w-xs">
                      Ask Donna about a specific visa type to generate a personalized roadmap
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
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
