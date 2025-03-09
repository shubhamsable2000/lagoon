
import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Play, Square, Volume2, VolumeX, Pause, RefreshCw } from 'lucide-react';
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
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [links, setLinks] = useState<{title: string, url: string}[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [lastUserActivity, setLastUserActivity] = useState<number>(Date.now());
  const [isReadyToSend, setIsReadyToSend] = useState(false);
  const [introductionPlayed, setIntroductionPlayed] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const PAUSE_THRESHOLD = 3000; // 3 seconds of silence to trigger sending

  // Initial welcome message
  useEffect(() => {
    if (!introductionPlayed) {
      const welcomeText = "Hello! I'm Donna, your immigration assistant. How can I help you today?";
      convertTextToSpeech(welcomeText);
      setIntroductionPlayed(true);
    }
  }, [introductionPlayed]);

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

        // Update the last activity timestamp when user speaks
        setLastUserActivity(Date.now());
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        setTranscript(finalTranscript || interimTranscript);
      };

      recognitionRef.current.onend = () => {
        // This is triggered when recognition stops for any reason
        if (isListening) {
          recognitionRef.current?.start();
        }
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
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]);

  // Effect to monitor user pauses and send message automatically
  useEffect(() => {
    if (!isListening || transcript.trim() === '' || isProcessing || isSpeaking) {
      // Clear any existing timer
      if (pauseTimerRef.current) {
        window.clearTimeout(pauseTimerRef.current);
        pauseTimerRef.current = null;
      }
      setIsReadyToSend(false);
      return;
    }

    // Clear existing timer
    if (pauseTimerRef.current) {
      window.clearTimeout(pauseTimerRef.current);
    }

    // Set a new timer
    pauseTimerRef.current = window.setTimeout(() => {
      if (transcript.trim() && isListening) {
        setIsReadyToSend(true);
        console.log("User paused for 3 seconds, preparing to send message");
      }
    }, PAUSE_THRESHOLD);

    return () => {
      if (pauseTimerRef.current) {
        window.clearTimeout(pauseTimerRef.current);
      }
    };
  }, [transcript, isListening, lastUserActivity, isProcessing, isSpeaking]);

  // Effect to send message when ready
  useEffect(() => {
    if (isReadyToSend && transcript.trim() && !isProcessing && !isSpeaking) {
      console.log("Automatically sending message after pause:", transcript);
      handleSendMessage();
      setIsReadyToSend(false);
    }
  }, [isReadyToSend, isProcessing, isSpeaking]);

  // Effect to auto-start listening when Donna finishes speaking
  useEffect(() => {
    if (!isSpeaking && audioSrc && !isListening && !isProcessing) {
      // Small delay to make it feel more natural
      const timer = setTimeout(() => {
        startListening();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isSpeaking, audioSrc, isListening, isProcessing]);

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

      // Convert text to speech when we get a new AI message
      if (lastMessage.voiceSummary) {
        convertTextToSpeech(lastMessage.voiceSummary);
      } else {
        const firstSentence = extractFirstSentence(lastMessage.text);
        convertTextToSpeech(firstSentence);
      }
    }
  }, [lastMessage]);

  const extractFirstSentence = (text: string): string => {
    // Extract just one clear sentence and add redirection to sidebar
    const sentenceRegex = /^(.*?[.!?])\s+/;
    const match = text.match(sentenceRegex);
    
    if (match) {
      return match[1] + " For more detailed information, please check the resources in the sidebar.";
    }
    
    // If no clear sentence break, return a brief version
    return text.length > 100 
      ? text.substring(0, 100) + "... For more detailed information, please check the resources in the sidebar." 
      : text + " For more information, please check the sidebar.";
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
      setIsListening(true);
      setLastUserActivity(Date.now());
      console.log("Started listening");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      console.log("Stopped listening");
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
      
      // If there's transcript content, send it
      if (transcript.trim()) {
        handleSendMessage();
      }
    } else {
      startListening();
    }
  };

  const handleSendMessage = () => {
    if (transcript.trim()) {
      console.log("Sending message:", transcript);
      onSendMessage(transcript);
      setTranscript("");
      stopListening();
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

  const pausePlayback = () => {
    if (audioRef.current && !isPaused && isSpeaking) {
      audioRef.current.pause();
      setIsPaused(true);
    } else if (audioRef.current && isPaused) {
      audioRef.current.play().then(() => {
        setIsPaused(false);
      }).catch(err => {
        console.error("Error resuming audio:", err);
      });
    }
  };
  
  const restartPlayback = () => {
    if (audioRef.current && audioSrc) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => {
        setIsSpeaking(true);
        setIsPaused(false);
      }).catch(err => {
        console.error("Error restarting audio:", err);
      });
    }
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const convertTextToSpeech = async (text: string) => {
    if (isMuted) return;
    
    try {
      console.log("Converting text to speech with ElevenLabs:", text.substring(0, 50) + "...");
      
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: { 
          text: text,
          // Using Sarah voice from ElevenLabs
          voiceId: 'EXAVITQu4vr4xnSDxMaL'
        }
      });

      if (error) {
        console.error('Text-to-speech error:', error);
        toast({
          title: "Speech Generation Error",
          description: "Could not generate voice response. Please try again later.",
          variant: "destructive",
        });
        return;
      }

      if (data?.audio) {
        console.log("Received audio data, length:", data.audio.length);
        const audioUrl = `data:audio/mp3;base64,${data.audio}`;
        setAudioSrc(audioUrl);
        setIsSpeaking(true);
        setIsPaused(false);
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
        onEnded={() => setIsSpeaking(false)}
        onPlay={() => setIsSpeaking(true)}
        onPause={() => isSpeaking && setIsPaused(true)}
        className="hidden"
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
        {/* Voice interaction area */}
        <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-black/40 to-black/60 rounded-xl border border-white/10 backdrop-blur-md">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Ask Donna</h2>
            <p className="text-gray-300">Speak your immigration question</p>
          </div>
          
          <div className="flex flex-col items-center justify-center space-y-4 w-full">
            {isListening && (
              <div className="w-full p-4 rounded-lg bg-black/20 border border-white/10 mb-4 max-h-32 overflow-y-auto">
                <p className="text-white">{transcript || "Listening..."}</p>
                {isReadyToSend && transcript && (
                  <p className="text-xs text-green-400 mt-2">Message ready to send...</p>
                )}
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
                disabled={isProcessing || isSpeaking}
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
                <>
                  <Button
                    onClick={stopSpeaking}
                    className="w-16 h-16 rounded-full bg-yellow-500 hover:bg-yellow-600"
                  >
                    <Square className="h-6 w-6" />
                  </Button>
                  
                  <Button
                    onClick={pausePlayback}
                    className="w-16 h-16 rounded-full bg-blue-500 hover:bg-blue-600"
                  >
                    {isPaused ? <Play className="h-6 w-6" /> : <Pause className="h-6 w-6" />}
                  </Button>
                  
                  <Button
                    onClick={restartPlayback}
                    className="w-16 h-16 rounded-full bg-purple-500 hover:bg-purple-600"
                  >
                    <RefreshCw className="h-6 w-6" />
                  </Button>
                </>
              )}
              
              {!isSpeaking && audioSrc && !isMuted && (
                <Button
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.play().then(() => {
                        console.log("Audio playback started manually");
                        setIsSpeaking(true);
                        setIsPaused(false);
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
          
          <div className="mt-4 p-3 bg-black/30 rounded-lg text-sm text-gray-400 max-w-md">
            <p>
              {isSpeaking 
                ? "Donna is speaking... I'll listen when she's done." 
                : isListening 
                  ? "I'm listening... I'll automatically respond after you pause for 3 seconds." 
                  : "Click the microphone to start. I'll respond after you pause for 3 seconds."}
            </p>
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
    </div>
  );
}
