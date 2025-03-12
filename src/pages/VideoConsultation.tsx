import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Mic, MicOff, VideoOff, Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DonnaAvatar } from '@/components/DonnaAvatar';
import { VideoInfoSidebar } from '@/components/VideoInfoSidebar';
import { ChatInput } from '@/components/ChatInput';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from '@/integrations/supabase/client';

// Message type for chat history
interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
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
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>(null);
  
  // O-1 Visa specific questions
  const [o1Questions, setO1Questions] = useState([
    "What field do you have extraordinary ability in? (Arts, Sciences, Education, Business, Athletics)",
    "Have you received any national or international awards for excellence in your field?",
    "Are you a member of any associations that require outstanding achievement for membership?",
    "Has your work been featured in professional or major trade publications?",
    "Have you served as a judge of others in your field?"
  ]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);

  // Check if user is logged in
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
      }
    };
    
    checkAuth();
  }, []);

  // Simulate connection to video call
  const handleConnect = () => {
    setIsConnecting(true);
    
    // Simulate connection delay
    setTimeout(() => {
      setIsConnected(true);
      setIsConnecting(false);
      
      // Add initial message from Donna
      const initialMessage = {
        id: `msg-${Date.now()}`,
        text: "Hello! I'm Donna, your AI immigration legal assistant. How can I help you today? You can ask me about visa eligibility, application processes, or any immigration questions you have.",
        isUser: false,
        timestamp: new Date()
      };
      setMessages([initialMessage]);
      
      // Simulate Donna speaking animation
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 4000);
    }, 2000);
  };

  // Handle disconnecting from call
  const handleDisconnect = () => {
    setIsConnected(false);
    setMessages([]);
    setConsultationStage('intro');
    setVisaType("");
    setQuestionIndex(0);
    setUserAnswers([]);
  };

  // Process user's visa query
  const processVisaQuery = (text: string) => {
    const lowerText = text.toLowerCase();
    
    // Detect O-1 visa mention
    if (lowerText.includes("o-1") || lowerText.includes("o1")) {
      setVisaType("O-1");
      return true;
    }
    
    // Could add more visa type detection here
    return false;
  };

  // Get O-1 visa assessment based on answers
  const getO1Assessment = (): string => {
    // This is a simplified assessment logic
    const positiveAnswers = userAnswers.filter(answer => 
      answer.toLowerCase().includes("yes") || 
      answer.toLowerCase().includes("award") ||
      answer.toLowerCase().includes("publication") ||
      !answer.toLowerCase().includes("no")
    ).length;
    
    if (positiveAnswers >= 3) {
      return "Based on your responses, you appear to have a strong case for O-1 visa eligibility. You've indicated several criteria that meet the extraordinary ability requirements. I recommend proceeding with the application process with professional legal assistance to properly document your achievements.";
    } else if (positiveAnswers >= 1) {
      return "You may potentially qualify for an O-1 visa, but your case will need strong supporting evidence. Consider gathering more documentation of your achievements and contributions in your field. Consulting with an immigration attorney would be beneficial to strengthen your application.";
    } else {
      return "Based on your responses, qualifying for an O-1 visa may be challenging at this time. The O-1 visa requires demonstrating extraordinary ability through extensive evidence. Consider developing more accomplishments in your field or exploring alternative visa options that might better match your current qualifications.";
    }
  };

  // Handle sending a message
  const handleSendMessage = (text: string) => {
    // Add user message
    const userMessage = {
      id: `msg-${Date.now()}-user`,
      text,
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Check for visa type queries in intro stage
    if (consultationStage === 'intro') {
      const isVisaQuery = processVisaQuery(text);
      
      if (isVisaQuery) {
        // Start O-1 consultation process
        setTimeout(() => {
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: `I'd be happy to help you assess your eligibility for an O-1 visa. The O-1 visa is for individuals with extraordinary ability in sciences, arts, education, business, or athletics. To better understand your situation, I'll need to ask you a few questions. ${o1Questions[0]}`,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          setConsultationStage('questions');
          setIsSpeaking(true);
          setTimeout(() => setIsSpeaking(false), 4000);
        }, 1000);
      } else {
        // General response for non-visa specific queries
        setTimeout(() => {
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: "I understand you have immigration questions. To provide the most accurate guidance, could you tell me what specific visa or immigration benefit you're interested in? For example, are you looking for information about student visas, work visas like H-1B or O-1, family-based immigration, or something else?",
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          setIsSpeaking(true);
          setTimeout(() => setIsSpeaking(false), 3000);
        }, 1000);
      }
    } else if (consultationStage === 'questions') {
      // Save the answer
      setUserAnswers(prev => [...prev, text]);
      
      // Move to next question or assessment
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
          setIsSpeaking(true);
          setTimeout(() => setIsSpeaking(false), 2000);
        }, 1000);
      } else {
        // Move to assessment stage
        setTimeout(() => {
          const assessment = getO1Assessment();
          const responseMessage = {
            id: `msg-${Date.now()}-ai`,
            text: `Thank you for answering all my questions. ${assessment} I've added some relevant resources and documentation about O-1 visas to the sidebar that you can reference. Would you like more specific information about any aspect of the O-1 application process?`,
            isUser: false,
            timestamp: new Date()
          };
          
          setMessages(prev => [...prev, responseMessage]);
          setConsultationStage('assessment');
          setIsSpeaking(true);
          setTimeout(() => setIsSpeaking(false), 6000);
        }, 1500);
      }
    } else {
      // Further questions after assessment
      setTimeout(() => {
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
        setIsSpeaking(true);
        setTimeout(() => setIsSpeaking(false), 4000);
      }, 1500);
    }
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      {/* Main video chat area */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center relative overflow-hidden bg-gradient-to-b from-black to-gray-900">
          {!isConnected ? (
            <div className="text-center">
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
                {/* Donna's video */}
                <div className="relative w-full max-w-2xl aspect-video bg-gradient-radial from-gray-800 to-gray-900 rounded-lg overflow-hidden border border-white/10 shadow-xl">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center">
                      <div className={`mb-2 ${isSpeaking ? 'glow-effect' : ''}`}>
                        <DonnaAvatar 
                          state={isSpeaking ? "speaking" : "idle"} 
                          className="w-32 h-32" 
                        />
                      </div>
                      <p className="text-lg font-medium">Donna AI</p>
                      <p className="text-sm text-gray-400">Immigration Legal Assistant</p>
                    </div>
                  </div>
                  
                  {/* User's video (small picture-in-picture) */}
                  {!isVideoOff && (
                    <div className="absolute bottom-4 right-4 w-48 aspect-video bg-gray-800 rounded-md overflow-hidden border border-white/20 shadow-lg">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-sm text-gray-400">Your camera</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Video controls */}
              <div className="h-20 flex items-center justify-center gap-4 border-t border-white/10 bg-black/80 backdrop-blur-sm">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className={`rounded-full w-12 h-12 ${isMuted ? 'bg-red-500/20 border-red-500/50 text-red-500' : 'bg-white/5 border-white/20'}`}
                  onClick={() => setIsMuted(!isMuted)}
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
                
                <Button 
                  variant="destructive" 
                  size="icon" 
                  className="rounded-full w-14 h-14 bg-red-600 hover:bg-red-700"
                  onClick={handleDisconnect}
                >
                  <Phone className="h-6 w-6 -rotate-135" />
                </Button>
              </div>
            </div>
          )}
        </div>
        
        {/* Chat input area - only visible when connected */}
        {isConnected && (
          <div className="h-16 border-t border-white/10 bg-black/90 flex items-center px-4">
            <ChatInput onSendMessage={handleSendMessage} />
          </div>
        )}
      </div>
      
      {/* Right sidebar with information and chat */}
      <VideoInfoSidebar visaType={visaType} stage={consultationStage} />
    </div>
  );
}
