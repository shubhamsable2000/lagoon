
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Message } from '@/types/chat';
import { extractStepsFromText } from '@/utils/textProcessing';

interface VoiceChatProps {
  onSendMessage: (message: string) => void;
  lastMessage: Message | null;
  isProcessing: boolean;
}

export function VoiceChat({ onSendMessage, lastMessage, isProcessing }: VoiceChatProps) {
  const { toast } = useToast();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [links, setLinks] = useState<{title: string, url: string}[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [hasIntroPlayed, setHasIntroPlayed] = useState(false);
  const [summary, setSummary] = useState<string>("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const pauseTimerRef = useRef<number | null>(null);

  // Effect to start or stop speech recognition
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: "Speech Recognition Not Available",
        description: "Your browser doesn't support speech recognition. Try using Chrome.",
        variant: "destructive",
      });
      return;
    }

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognitionAPI();
    
    if (recognitionRef.current) {
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscript(finalTranscript || interimTranscript);
        lastActivityRef.current = Date.now(); // Update last activity timestamp
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        toast({
          title: "Error",
          description: `Speech recognition error: ${event.error}`,
          variant: "destructive",
        });
      };

      // Handle when speech recognition ends
      recognitionRef.current.onend = () => {
        // Only restart if still in listening mode
        if (isListening && !isSpeaking) {
          console.log("Restarting speech recognition...");
          recognitionRef.current?.start();
        }
      };
    }

    // Cleanup function
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (pauseTimerRef.current) {
        clearInterval(pauseTimerRef.current);
      }
    };
  }, [toast, isListening, isSpeaking]);

  // Effect to detect pauses in speech and automatically send message
  useEffect(() => {
    if (isListening && !isSpeaking) {
      // Start checking for pauses
      pauseTimerRef.current = window.setInterval(() => {
        const now = Date.now();
        const timeSinceLastActivity = now - lastActivityRef.current;
        
        // If there's been a significant pause (3 seconds) and we have transcription
        if (timeSinceLastActivity > 3000 && transcript.trim()) {
          console.log(`Detected pause of ${timeSinceLastActivity}ms, auto-sending message`);
          sendTranscript();
        }
      }, 1000);
    } else {
      // Clear the timer when not listening or when Donna is speaking
      if (pauseTimerRef.current) {
        clearInterval(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
    }

    return () => {
      if (pauseTimerRef.current) {
        clearInterval(pauseTimerRef.current);
      }
    };
  }, [isListening, isSpeaking, transcript]);

  // Effect to play audio when available
  useEffect(() => {
    if (audioSrc && audioRef.current && !isMuted) {
      console.log("Attempting to play audio...");
      
      // Create a function to handle play attempt with retry
      const attemptPlay = async () => {
        try {
          await audioRef.current?.play();
          console.log("Audio playback started successfully");
        } catch (error) {
          console.error('Error playing audio:', error);
          
          // Handle browser autoplay policy restrictions
          if (error instanceof DOMException && error.name === 'NotAllowedError') {
            toast({
              title: "Autoplay Blocked",
              description: "Please click the play button to hear the response.",
              variant: "default",
            });
          } else {
            toast({
              title: "Audio Playback Error",
              description: "Couldn't play the audio response automatically.",
              variant: "destructive",
            });
          }
          setIsSpeaking(false);
        }
      };
      
      attemptPlay();
    }
  }, [audioSrc, toast, isMuted]);

  // Effect to extract steps and links from response
  useEffect(() => {
    if (lastMessage && !lastMessage.isUser) {
      // Extract steps from the message
      const extractedSteps = extractStepsFromText(lastMessage.text);
      setSteps(extractedSteps);

      // Extract links from the message
      if (lastMessage.sources) {
        setLinks(lastMessage.sources);
      } else {
        // Extract links from markdown style links [title](url)
        const linkRegex = /\[(.*?)\]\((https?:\/\/[^\s\)]+)\)/g;
        const extractedLinks = [];
        let match;
        
        while ((match = linkRegex.exec(lastMessage.text)) !== null) {
          extractedLinks.push({
            title: match[1],
            url: match[2]
          });
        }
        
        setLinks(extractedLinks);
      }

      // Generate summary (first 2 sentences)
      const sentences = lastMessage.text.match(/[^.!?]+[.!?]+/g) || [];
      const briefSummary = sentences.slice(0, 2).join(' ');
      setSummary(briefSummary);

      // Convert text to speech when we get a new AI message
      convertTextToSpeech(briefSummary + " I have more information available in the resources section.");
    }
  }, [lastMessage]);

  // Play intro when component mounts
  useEffect(() => {
    if (!hasIntroPlayed) {
      const introMessage = "Hi, I'm Donna, your legal assistant. Click the microphone button and ask me any immigration question.";
      convertTextToSpeech(introMessage);
      setHasIntroPlayed(true);
    }
  }, [hasIntroPlayed]);

  const sendTranscript = () => {
    if (transcript.trim()) {
      onSendMessage(transcript);
      setTranscript("");
      lastActivityRef.current = Date.now();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      
      // Send the transcript if it's not empty
      if (transcript.trim()) {
        sendTranscript();
      }
    } else {
      // Stop speaking if Donna is currently talking
      if (isSpeaking) {
        stopSpeaking();
      }
      
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsListening(true);
        lastActivityRef.current = Date.now();
      }
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      if (!isMuted) {
        audioRef.current.pause();
        setIsSpeaking(false);
      } else if (audioSrc) {
        audioRef.current.play().then(() => setIsSpeaking(true)).catch(err => {
          console.error("Error resuming audio after unmute:", err);
        });
      }
    }
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsSpeaking(false);
    }
  };

  const convertTextToSpeech = async (text: string) => {
    if (isMuted) return;
    
    try {
      console.log("Converting text to speech:", text.substring(0, 50) + "...");
      
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { text: text, voice: "nova" }
      });

      if (error) {
        console.error('Text-to-speech error:', error);
        toast({
          title: "Speech Generation Error",
          description: "Could not generate voice response. Please check if the ElevenLabs API key is set correctly.",
          variant: "destructive",
        });
        return;
      }

      if (data?.audio) {
        console.log("Received audio data, length:", data.audio.length);
        const audioUrl = `data:audio/mp3;base64,${data.audio}`;
        setAudioSrc(audioUrl);
        setIsSpeaking(true);
      } else {
        console.error('No audio data received:', data);
        toast({
          title: "Speech Generation Error",
          description: "No audio data received from the API.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error converting text to speech:', error);
      toast({
        title: "Speech Generation Error",
        description: "Could not generate voice response.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col w-full h-full">
      <audio 
        ref={audioRef} 
        src={audioSrc || ''} 
        onEnded={() => {
          setIsSpeaking(false);
          // Automatically start listening after Donna finishes talking
          if (!isListening && recognitionRef.current) {
            recognitionRef.current.start();
            setIsListening(true);
            lastActivityRef.current = Date.now();
          }
        }}
        onPlay={() => setIsSpeaking(true)}
        onPause={() => setIsSpeaking(false)}
        className="hidden"
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
        {/* Voice interaction area */}
        <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-black/40 to-black/60 rounded-xl border border-white/10 backdrop-blur-md">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Ask Donna</h2>
            <p className="text-gray-300">Speak your immigration question</p>
            {summary && (
              <div className="mt-4 p-3 bg-black/20 border border-white/10 rounded-lg">
                <p className="text-white text-sm">{summary}</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-col items-center justify-center space-y-4 w-full">
            {isListening && (
              <div className="w-full p-4 rounded-lg bg-black/20 border border-white/10 mb-4 max-h-32 overflow-y-auto">
                <p className="text-white">{transcript || "Listening..."}</p>
              </div>
            )}
            
            <div className="flex space-x-4">
              <Button
                onClick={toggleListening}
                className={`w-16 h-16 rounded-full ${
                  isListening 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-chat-primary hover:bg-chat-primary/90'
                }`}
                disabled={isProcessing}
              >
                {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              </Button>
              
              <Button
                onClick={toggleMute}
                className={`w-16 h-16 rounded-full ${
                  isMuted 
                    ? 'bg-gray-500 hover:bg-gray-600' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
              >
                {isMuted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
              </Button>
              
              {isSpeaking && (
                <Button
                  onClick={stopSpeaking}
                  className="w-16 h-16 rounded-full bg-yellow-500 hover:bg-yellow-600"
                >
                  <Square className="h-6 w-6" />
                </Button>
              )}
              
              {!isSpeaking && audioSrc && !isMuted && (
                <Button
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.play().then(() => {
                        console.log("Audio playback started manually");
                        setIsSpeaking(true);
                      }).catch(err => {
                        console.error("Manual playback failed:", err);
                      });
                    }
                  }}
                  className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600"
                >
                  <Play className="h-6 w-6" />
                </Button>
              )}
            </div>
            
            {isProcessing && (
              <div className="mt-4">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-chat-primary"></div>
              </div>
            )}
          </div>
        </div>
        
        {/* Visual guide area */}
        <div className="flex flex-col h-full overflow-hidden bg-black/20 rounded-xl border border-white/10 backdrop-blur-md">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-xl font-semibold text-white">Step-by-Step Guide</h2>
          </div>
          
          <div className="flex-grow overflow-y-auto p-4">
            {steps.length > 0 ? (
              <ol className="list-decimal list-inside space-y-3">
                {steps.map((step, index) => (
                  <li key={index} className="text-gray-200 leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-gray-400 italic">
                {isProcessing 
                  ? "Processing your question..." 
                  : "Ask a question to get step-by-step guidance"}
              </p>
            )}
          </div>
          
          {links.length > 0 && (
            <>
              <Separator className="bg-white/10" />
              <div className="p-4">
                <h3 className="text-lg font-medium text-white mb-2">Helpful Resources</h3>
                <ul className="space-y-2">
                  {links.map((link, index) => (
                    <li key={index}>
                      <a 
                        href={link.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-chat-primary hover:text-chat-primary/80 underline flex items-center"
                      >
                        {link.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Debugging info */}
      <div className="mt-4 p-3 bg-black/30 rounded text-xs text-gray-400">
        <p>Audio status: {isSpeaking ? "Playing" : "Not playing"} | Muted: {isMuted ? "Yes" : "No"} | Audio source: {audioSrc ? "Available" : "None"}</p>
      </div>
    </div>
  );
}
