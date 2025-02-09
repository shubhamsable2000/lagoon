import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, Send, Mic, MicOff } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { findClientByName, formatClientResponse } from "@/utils/clientQueries"
import type { Client } from "@/utils/clientQueries"
import { DonnaAvatar } from "./DonnaAvatar"

interface Message {
  content: string;
  isUser: boolean;
  timestamp: Date;
  audio?: string;
  fileData?: string;
  fileName?: string;
}

// Sample client data - in a real application, this would come from your database
const clients: Client[] = [
  {
    id: '1',
    name: 'Theresa Webb',
    phone: '(555) 123-4567',
    pendingBalance: 1500.00,
    openedAt: '22/10/2022',
    lastActivity: '15/03/2024',
    status: 'Active',
    attorneyAssigned: 'John Smith',
    caseType: ['Immigration', 'Family', 'Employment'],
    address: '123 Main St, New York, NY 10001',
    aNumber: 'A123456789',
    docketNumber: 'DOC-2024-001',
    nextHearingDate: '2024-04-15',
  },
  {
    id: '2',
    name: 'Robert Fox',
    phone: '(555) 456-7890',
    pendingBalance: 3200.00,
    openedAt: '18/06/2023',
    lastActivity: '12/03/2024',
    status: 'Active',
    attorneyAssigned: 'Emily Davis',
    caseType: ['Immigration', 'Employment'],
  },
  {
    id: '3',
    name: 'Cameron Williamson',
    phone: '(555) 234-5678',
    pendingBalance: 2300.00,
    openedAt: '15/01/2023',
    lastActivity: '14/03/2024',
    status: 'Pending',
    attorneyAssigned: 'Sarah Johnson',
    caseType: ['Immigration', 'Employment'],
  },
  {
    id: '4',
    name: 'Leslie Alexander',
    phone: '(555) 345-6789',
    pendingBalance: 800.00,
    openedAt: '03/03/2023',
    lastActivity: '10/03/2024',
    status: 'Closed',
    attorneyAssigned: 'Michael Brown',
    caseType: ['Family'],
  },
  {
    id: '5',
    name: 'Jane Cooper',
    phone: '(555) 567-8901',
    pendingBalance: 1750.00,
    openedAt: '30/09/2023',
    lastActivity: '13/03/2024',
    status: 'Pending',
    attorneyAssigned: 'David Wilson',
    caseType: ['Family', 'Employment'],
  }
];

export function ChatWithDonna() {
  const { toast } = useToast()
  const [messages, setMessages] = useState<Message[]>([
    {
      content: "Hi! I'm Donna, your AI assistant. I can help you with:\n\n• Finding case numbers\n• Checking application status\n• Understanding dashboard data\n• Answering general questions\n\nHow can I assist you today?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const [donnaState, setDonnaState] = useState<"idle" | "listening" | "searching" | "speaking">("idle")
  const [recordingDuration, setRecordingDuration] = useState(0)
  const recordingTimer = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setAudioContext(new AudioContext())
  }, [])

  useEffect(() => {
    if (isRecording) {
      recordingTimer.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1)
      }, 1000)
    } else {
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current)
      }
      setRecordingDuration(0)
    }

    return () => {
      if (recordingTimer.current) {
        clearInterval(recordingTimer.current)
      }
    }
  }, [isRecording])

  const handleClientQuery = (message: string) => {
    // Simple pattern matching for client queries
    const nameMatch = message.toLowerCase().match(/(?:case|status|information|info|details).*?(for|about)\s+(\w+)/i);
    if (nameMatch) {
      const clientName = nameMatch[2];
      const client = findClientByName(clientName, clients);
      return formatClientResponse(client);
    }
    return null;
  };

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;

    // Add user message
    const userMessage: Message = {
      content: messageText,
      isUser: true,
      timestamp: new Date(),
    }
    
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setDonnaState("searching")

    try {
      // Check if it's a client query first
      const clientResponse = handleClientQuery(messageText);
      if (clientResponse) {
        const aiResponse: Message = {
          content: clientResponse,
          isUser: false,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, aiResponse])
        setDonnaState("speaking")

        // Convert response to speech
        const speechResponse = await supabase.functions.invoke('voice-chat', {
          body: { text: clientResponse },
        })

        if (speechResponse.error) throw speechResponse.error

        // Play the audio response
        const audio = new Audio(`data:audio/mp3;base64,${speechResponse.data.audio}`)
        audio.addEventListener('ended', () => setDonnaState("idle"))
        await audio.play()
        return;
      }

      // If not a client query, proceed with general chat
      const { data, error } = await supabase.functions.invoke('chat', {
        body: { 
          message: messageText,
          userProfile: null, // You can add user profile info here if available
        },
      })

      if (error) throw error

      if (!data.answer) {
        throw new Error('No response received from assistant')
      }

      const aiResponse: Message = {
        content: data.answer,
        isUser: false,
        timestamp: new Date(),
        audio: data.audio,
        fileData: data.fileData,
        fileName: data.fileName
      }
      setMessages((prev) => [...prev, aiResponse])

      setDonnaState("speaking")
      // Convert response to speech
      const speechResponse = await supabase.functions.invoke('voice-chat', {
        body: { text: data.answer },
      })

      if (speechResponse.error) throw speechResponse.error

      // Play the audio response
      const audio = new Audio(`data:audio/mp3;base64,${data.audio}`)
      audio.addEventListener('ended', () => setDonnaState("idle"))
      await audio.play()

      // If there's a file, automatically trigger download
      if (data.fileData && data.fileName) {
        const byteCharacters = atob(data.fileData);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = data.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

    } catch (error) {
      console.error('Error sending message:', error)
      setDonnaState("idle")
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      })
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream)
      chunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const reader = new FileReader()
        
        reader.onloadend = async () => {
          if (typeof reader.result === 'string') {
            const base64Audio = reader.result.split(',')[1]
            try {
              setDonnaState("searching")
              const { data, error } = await supabase.functions.invoke('voice-chat', {
                body: { audio: base64Audio },
              })

              if (error) throw error

              // Add transcribed text as user message
              setMessages(prev => [...prev, {
                content: data.text,
                isUser: true,
                timestamp: new Date()
              }])

              // Add AI response
              setMessages(prev => [...prev, {
                content: data.answer,
                isUser: false,
                timestamp: new Date()
              }])

              setDonnaState("speaking")
              // Play audio response
              const audio = new Audio(`data:audio/mp3;base64,${data.audio}`)
              audio.addEventListener('ended', () => setDonnaState("idle"))
              await audio.play()

            } catch (error) {
              console.error('Error processing voice:', error)
              setDonnaState("idle")
              toast({
                title: "Error",
                description: "Failed to process voice. Please try again.",
                variant: "destructive",
              })
            }
          }
        }
        reader.readAsDataURL(audioBlob)
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
      setDonnaState("listening")
      
      // Play the greeting message when recording starts
      const greeting = "How can I help you today?";
      setMessages(prev => [...prev, {
        content: greeting,
        isUser: false,
        timestamp: new Date()
      }]);

      // Convert greeting to speech
      try {
        const speechResponse = await supabase.functions.invoke('voice-chat', {
          body: { text: greeting },
        });

        if (speechResponse.error) throw speechResponse.error;

        const audio = new Audio(`data:audio/mp3;base64,${speechResponse.data.audio}`);
        await audio.play();
      } catch (error) {
        console.error('Error playing greeting:', error);
      }

      toast({
        title: "Recording started",
        description: "Listening to your question...",
      })

    } catch (error) {
      console.error('Error starting recording:', error)
      setDonnaState("idle")
      toast({
        title: "Error",
        description: "Failed to access microphone. Please check your permissions.",
        variant: "destructive",
      })
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setDonnaState("searching")
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <DonnaAvatar state={donnaState} />
          <div>
            <h2 className="text-lg font-semibold text-white">Ask Donna</h2>
            <p className="text-sm text-gray-400">Your AI assistant for dashboard queries</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.isUser ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3 ${
                  message.isUser
                    ? "bg-primary text-primary-foreground"
                    : "bg-gray-800 text-white"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.fileData && message.fileName && (
                  <div className="mt-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const byteCharacters = atob(message.fileData!);
                        const byteNumbers = new Array(byteCharacters.length);
                        for (let i = 0; i < byteCharacters.length; i++) {
                          byteNumbers[i] = byteCharacters.charCodeAt(i);
                        }
                        const byteArray = new Uint8Array(byteNumbers);
                        const blob = new Blob([byteArray], { type: 'application/pdf' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = message.fileName!;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        URL.revokeObjectURL(url);
                      }}
                    >
                      Download {message.fileName}
                    </Button>
                  </div>
                )}
                <span className="text-xs opacity-70 mt-2 block">
                  {message.timestamp.toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-gray-800">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") handleSendMessage(input)
            }}
            placeholder="Ask anything..."
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
          />
          <Button
            onClick={() => handleSendMessage(input)}
            size="icon"
            className="bg-primary hover:bg-primary/90"
          >
            <Send className="h-4 w-4" />
          </Button>
          <div className="relative">
            <Button
              onClick={isRecording ? stopRecording : startRecording}
              size="icon"
              variant={isRecording ? "destructive" : "secondary"}
              className="transition-colors duration-200"
            >
              {isRecording ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>
            {isRecording && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-background border border-border px-2 py-1 rounded text-xs">
                {formatTime(recordingDuration)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
