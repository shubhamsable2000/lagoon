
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
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>(null);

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
        text: "Hello! I'm Donna, your AI legal assistant. How can I help you with your immigration questions today?",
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
    
    // Simulate AI response after a delay
    setTimeout(() => {
      const aiResponses = [
        "I understand your concern about the visa application process. Based on your situation, I'd recommend focusing on gathering the supporting documentation first.",
        "That's a great question about green card eligibility. The requirements depend on your specific immigration pathway, but I can guide you through the general criteria.",
        "Regarding your question about the naturalization timeline, it typically takes 6-12 months after filing Form N-400, but processing times can vary by location.",
        "For work visas like H-1B, the employer plays a crucial role in the sponsorship process. Let me explain what documentation you'll need to provide.",
        "Family-based immigration has several categories with different waiting periods. Based on your relationship with the US citizen, I can provide more specific guidance."
      ];
      
      const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
      
      const aiMessage = {
        id: `msg-${Date.now()}-ai`,
        text: randomResponse,
        isUser: false,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Simulate Donna speaking animation
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 3000);
    }, 1500);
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
                        <DonnaAvatar size="xl" />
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
      <VideoInfoSidebar />
    </div>
  );
}
