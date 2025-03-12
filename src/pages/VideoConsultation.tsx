import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Mic, MicOff, VideoOff, Phone, MessageSquare, Volume2, Volume, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DonnaAvatar } from '@/components/DonnaAvatar';
import { VideoInfoSidebar } from '@/components/VideoInfoSidebar';
import { ChatInput } from '@/components/ChatInput';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface Resource {
  title: string;
  description?: string;
  url?: string;
  downloadable?: boolean;
}

export default function VideoConsultation() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [consultationStage, setConsultationStage] = useState<'intro' | 'questions' | 'assessment'>('intro');
  const [visaType, setVisaType] = useState<string>("");
  const [userProfile, setUserProfile] = useState<any>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [volume, setVolume] = useState(80);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userName, setUserName] = useState("there");
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [o1Questions, setO1Questions] = useState([
    "What field do you have extraordinary ability in? (Arts, Sciences, Education, Business, Athletics)",
    "Have you received any national or international awards for excellence in your field?",
    "Are you a member of any associations that require outstanding achievement for membership?",
    "Has your work been featured in professional or major trade publications?",
    "Have you served as a judge of others in your field?"
  ]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);

  useEffect(() => {
    audioRef.current = new Audio();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: session } = await supabase.auth.getSession();
      if (session && session.session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.session.user.id)
          .single();
        
        setUserProfile(profile);
        if (profile?.name) {
          setUserName(profile.name.split(' ')[0] || "there");
        }
      }
    };
    
    checkAuth();
  }, []);

  const speakText = async (text: string) => {
    try {
      setIsSpeaking(true);
      
      const { data, error } = await supabase.functions.invoke('voice-chat', {
        body: { text },
      });
      
      if (error) {
        console.error('Error converting text to speech:', error);
        setIsSpeaking(false);
        return;
      }
      
      if (data?.audio) {
        const byteCharacters = atob(data.audio);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'audio/mp3' });
        
        const audioUrl = URL.createObjectURL(blob);
        
        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.volume = volume / 100;
          
          audioRef.current.onended = () => {
            setIsSpeaking(false);
            URL.revokeObjectURL(audioUrl);
          };
          
          audioRef.current.play();
        }
      } else {
        setIsSpeaking(false);
      }
    } catch (error) {
      console.error('Error in text-to-speech:', error);
      setIsSpeaking(false);
    }
  };

  const startListening = async () => {
    if (isListening || isMuted) return;
    
    try {
      setIsListening(true);
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };
      
      mediaRecorder.onstop = async () => {
        setIsListening(false);
        setIsProcessing(true);
        
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = reader.result?.toString().split(',')[1];
          
          if (base64Audio) {
            try {
              const { data, error } = await supabase.functions.invoke('voice-chat', {
                body: { audio: base64Audio }
              });
              
              if (error) {
                console.error('Error processing audio:', error);
                toast({
                  title: "Error",
                  description: "Failed to process your speech",
                  variant: "destructive"
                });
                setIsProcessing(false);
                return;
              }
              
              if (data?.text) {
                handleSendMessage(data.text);
              }
              
              setIsProcessing(false);
            } catch (error) {
              console.error('Error in speech processing:', error);
              setIsProcessing(false);
            }
          }
        };
      };
      
      mediaRecorder.start();
      
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      }, 5000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setIsListening(false);
      toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access to use voice features",
        variant: "destructive"
      });
    }
  };

  const handleConnect = () => {
    setIsConnecting(true);
    
    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
      
      const initialMessage = {
        id: `msg-${Date.now()}`,
        text: `Hello ${userName}! I'm Donna, your AI immigration legal assistant. How can I help you today? You can ask me about visa eligibility, application processes, or any immigration questions you have.`,
        isUser: false,
        timestamp: new Date()
      };
      setMessages([initialMessage]);
      
      speakText(`Hello ${userName}! I'm Donna, your AI immigration legal assistant. How can I help you today?`);
    }, 2000);
  };

  const handleDisconnect = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsConnected(false);
    setMessages([]);
    setConsultationStage('intro');
    setVisaType("");
    setQuestionIndex(0);
    setUserAnswers([]);
    setResources([]);
  };

  const processVisaQuery = (text: string) => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes("o-1") || lowerText.includes("o1")) {
      setVisaType("O-1");
      
      setResources([
        {
          title: "O-1 Visa Eligibility Criteria",
          description: "Comprehensive guide to O-1 visa requirements and eligibility standards",
          downloadable: true
        },
        {
          title: "USCIS O-1 Visa Official Page",
          description: "Official government information on O-1 visa application process",
          url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement"
        },
        {
          title: "O-1 Documentation Checklist",
          description: "Complete list of required documents for your O-1 application",
          downloadable: true
        }
      ]);
      
      return true;
    }
    
    return false;
  };

  const getO1Assessment = (): string => {
    const positiveAnswers = userAnswers.filter(answer => 
      answer.toLowerCase().includes("yes") || 
      answer.toLowerCase().includes("award") ||
      answer.toLowerCase().includes("publication") ||
      !answer.toLowerCase().includes("no")
    ).length;
    
    if (positiveAnswers >= 3) {
      return "Based on your responses, you appear to have a strong case for O-1 visa eligibility. You've indicated several criteria that meet the extraordinary ability requirements. I recommend proceeding with the application process with professional legal assistance to properly document your achievements. I've added some relevant resources about O-1 visas to the sidebar that you can reference.";
    } else if (positiveAnswers >= 1) {
      return "You may potentially qualify for an O-1 visa, but your case will need strong supporting evidence. Consider gathering more documentation of your achievements and contributions in your field. Consulting with an immigration attorney would be beneficial to strengthen your application. I've added some resources about O-1 visas to the sidebar that you can reference.";
    } else {
      return "Based on your responses, qualifying for an O-1 visa may be challenging at this time. The O-1 visa requires demonstrating extraordinary ability through extensive evidence. Consider developing more accomplishments in your field or exploring alternative visa options that might better match your current qualifications. I've added some resources about O-1 visas to the sidebar that you can reference.";
    }
  };

  const handleSendMessage = (text: string) => {
    const userMessage = {
      id: `msg-${Date.now()}-user`,
      text,
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    if (consultationStage === 'intro') {
      const isVisaQuery = processVisaQuery(text);
      
      if (isVisaQuery) {
        setTimeout(() => {
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: `I'd be happy to help you assess your eligibility for an O-1 visa. The O-1 visa is for individuals with extraordinary ability in sciences, arts, education, business, or athletics. To better understand your situation, I'll need to ask you a few questions. ${o1Questions[0]}`,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          setConsultationStage('questions');
          
          speakText(`I'd be happy to help you assess your eligibility for an O-1 visa. The O-1 visa is for individuals with extraordinary ability in sciences, arts, education, business, or athletics. To better understand your situation, I'll need to ask you a few questions. ${o1Questions[0]}`);
        }, 1000);
      } else {
        setTimeout(() => {
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: "I understand you have immigration questions. To provide the most accurate guidance, could you tell me what specific visa or immigration benefit you're interested in? For example, are you looking for information about student visas, work visas like H-1B or O-1, family-based immigration, or something else?",
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          
          speakText("I understand you have immigration questions. To provide the most accurate guidance, could you tell me what specific visa or immigration benefit you're interested in?");
        }, 1000);
      }
    } else if (consultationStage === 'questions') {
      setUserAnswers(prev => [...prev, text]);
      
      if (questionIndex < o1Questions.length - 1) {
        setTimeout(() => {
          const nextIndex = questionIndex + 1;
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: o1Questions[nextIndex],
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          setQuestionIndex(nextIndex);
          
          speakText(o1Questions[nextIndex]);
        }, 1000);
      } else {
        setTimeout(() => {
          const assessment = getO1Assessment();
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: `Thank you for answering all my questions. ${assessment} Would you like more specific information about any aspect of the O-1 application process?`,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          setConsultationStage('assessment');
          
          speakText(`Thank you for answering all my questions. Based on your responses, I've added some resources about O-1 visas to the sidebar. Would you like more specific information about any aspect of the O-1 application process?`);
        }, 1500);
      }
    } else {
      const followUpResponses = [
        "That's a great question about the O-1 visa process. The application typically requires Form I-129, evidence of your extraordinary ability, consultation letters from relevant organizations, and a detailed itinerary of your work in the US. The processing time can range from 2-6 months, though premium processing is available for an additional fee.",
        "For the O-1 visa, you'll need to demonstrate extraordinary ability through evidence like major awards, high salary, memberships in prestigious associations, published material about you, original contributions to your field, or serving as a judge of others' work. The more criteria you meet, the stronger your case will be.",
        "If you're considering applying for an O-1 visa, I recommend working with an experienced immigration attorney who specializes in extraordinary ability cases. They can help you identify and properly document your achievements to build the strongest possible case.",
        "Your O-1 petition must include a specific plan for your work in the US, including contracts, itineraries, or other documentation that shows what you'll be doing. Having a strong sponsor or agent who can demonstrate why your extraordinary abilities are needed is also important."
      ];
      
      const randomResponse = followUpResponses[Math.floor(Math.random() * followUpResponses.length)];
      
      const responseMessage = {
        id: `msg-${Date.now()}-ai`,
        text: randomResponse,
        isUser: false,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, responseMessage]);
      
      const shortenedResponse = randomResponse.split('.').slice(0, 2).join('.') + '.';
      speakText(shortenedResponse);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100;
    }
  };

  const getVolumeIcon = () => {
    if (volume === 0) return <VolumeX />;
    if (volume < 50) return <Volume />;
    return <Volume2 />;
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white overflow-hidden">
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center relative overflow-hidden">
          {!isConnected ? (
            <div className="text-center p-6 bg-black/30 backdrop-blur-lg rounded-xl border border-white/10 max-w-lg">
              <h2 className="text-2xl font-bold mb-6">Video Consultation with Donna</h2>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                Connect with Donna, your AI legal assistant, for personalized immigration advice through video consultation.
              </p>
              <Button 
                onClick={handleConnect} 
                disabled={isConnecting}
                className="bg-chat-primary hover:bg-chat-primary/90 text-black font-medium px-6 py-6"
                size="lg"
              >
                {isConnecting ? (
                  <span className="animate-typing">Connecting</span>
                ) : (
                  <>
                    <Video className="mr-2 h-5 w-5" />
                    Start Video Consultation
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 flex items-center justify-center p-4 relative">
                <div className="absolute inset-0 bg-gradient-radial from-transparent to-black/90 z-0"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZGVmcz4KICA8cGF0dGVybiBpZD0icGF0dGVybiIgeD0iMCIgeT0iMCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj4KICAgIDxjaXJjbGUgY3g9IjEwIiBjeT0iMTAiIHI9IjEiIGZpbGw9InJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wMykiIC8+CiAgPC9wYXR0ZXJuPgo8L2RlZnM+CjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjcGF0dGVybikiIC8+Cjwvc3ZnPg==')]"></div>
                
                <div className="relative w-full max-w-3xl aspect-video bg-gradient-to-b from-gray-900 to-black rounded-xl overflow-hidden border border-white/10 shadow-2xl z-10">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center">
                      <div className={`mb-4 ${isSpeaking ? 'animate-pulse' : ''}`}>
                        <DonnaAvatar 
                          state={isSpeaking ? "speaking" : isProcessing ? "searching" : isListening ? "listening" : "idle"} 
                          className="w-40 h-40" 
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-medium">Donna AI</p>
                        <p className="text-sm text-gray-400">Immigration Legal Assistant</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="absolute bottom-8 left-0 right-0 flex justify-center space-x-1">
                    <div className="w-1 h-4 bg-chat-primary rounded-full animate-sound-wave-1"></div>
                    <div className="w-1 h-6 bg-chat-primary rounded-full animate-sound-wave-2"></div>
                    <div className="w-1 h-8 bg-chat-primary rounded-full animate-sound-wave-3"></div>
                    <div className="w-1 h-10 bg-chat-primary rounded-full animate-sound-wave-2"></div>
                    <div className="w-1 h-6 bg-chat-primary rounded-full animate-sound-wave-1"></div>
                  </div>
                  
                  <div className="absolute top-4 left-4 flex items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                    <span className="text-xs text-gray-300">Connected</span>
                  </div>
                  
                  {!isVideoOff && (
                    <div className="absolute bottom-4 right-4 w-60 aspect-video bg-gray-800 rounded-md overflow-hidden border border-white/20 shadow-lg">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-sm text-gray-400">Your camera</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="h-24 flex items-center justify-center gap-4 border-t border-white/10 bg-black/80 backdrop-blur-sm p-4">
                <div className="flex gap-4">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className={`rounded-full w-12 h-12 ${isMuted ? 'bg-red-500/20 border-red-500/50 text-red-500' : 'bg-white/5 border-white/20'}`}
                    onClick={() => {
                      setIsMuted(!isMuted);
                      if (isListening && !isMuted) {
                        setIsListening(false);
                      }
                    }}
                  >
                    {isMuted ? <MicOff /> : <Mic />}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className={`rounded-full w-12 h-12 ${isVideoOff ? 'bg-red-500/20 border-red-500/50 text-red-500' : 'bg-white/5 border-white/20'}`}
                    onClick={() => setIsVideoOff(!isVideoOff)}
                  >
                    {isVideoOff ? <VideoOff /> : <Video />}
                  </Button>
                </div>
                
                <Button 
                  variant="destructive" 
                  size="icon" 
                  className="rounded-full w-14 h-14 bg-red-600 hover:bg-red-700"
                  onClick={handleDisconnect}
                >
                  <Phone className="h-6 w-6 -rotate-135" />
                </Button>
                
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-full border border-white/10">
                    <button 
                      className="text-white/80 hover:text-white"
                      onClick={() => handleVolumeChange(0)}
                    >
                      {getVolumeIcon()}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
                      className="w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  <Button 
                    variant="outline"
                    size="icon"
                    className={`rounded-full w-12 h-12 ${isListening || isProcessing ? 'bg-chat-primary/20 border-chat-primary text-chat-primary animate-pulse' : 'bg-white/5 border-white/20'}`}
                    onClick={startListening}
                    disabled={isMuted || isListening || isProcessing}
                  >
                    <Mic className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {isConnected && (
          <div className="h-16 border-t border-white/10 bg-black/90 flex items-center px-4">
            <ChatInput onSendMessage={handleSendMessage} />
          </div>
        )}
      </div>
      
      <VideoInfoSidebar visaType={visaType} stage={consultationStage} resources={resources} />
    </div>
  );
}
