
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, Send, Mic, MicOff } from "lucide-react"
import { useState, useRef, useEffect } from "react"
import { supabase } from "@/integrations/supabase/client"
import { useToast } from "@/hooks/use-toast"

interface Message {
  content: string
  isUser: boolean
  timestamp: Date
}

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

  useEffect(() => {
    setAudioContext(new AudioContext())
  }, [])

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim()) return

    // Add user message
    const userMessage: Message = {
      content: messageText,
      isUser: true,
      timestamp: new Date(),
    }
    
    setMessages((prev) => [...prev, userMessage])
    setInput("")

    try {
      const { data, error } = await supabase.functions.invoke('chat', {
        body: { 
          message: messageText,
          isFirstMessage: false,
          isDetailedResponse: false
        },
      })

      if (error) throw error

      const aiResponse: Message = {
        content: data.answer,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])

      // Convert response to speech
      const speechResponse = await supabase.functions.invoke('voice-chat', {
        body: { text: data.answer },
      })

      if (speechResponse.error) throw speechResponse.error

      // Play the audio response
      const audio = new Audio(`data:audio/mp3;base64,${speechResponse.data.audio}`)
      await audio.play()

    } catch (error) {
      console.error('Error sending message:', error)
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

              // Play audio response
              const audio = new Audio(`data:audio/mp3;base64,${data.audio}`)
              await audio.play()

            } catch (error) {
              console.error('Error processing voice:', error)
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
      
      toast({
        title: "Recording started",
        description: "Listening to your question...",
      })

    } catch (error) {
      console.error('Error starting recording:', error)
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
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-primary" />
          <h2 className="text-lg font-semibold text-white">Ask Donna</h2>
        </div>
        <p className="text-sm text-gray-400 mt-2">Your AI assistant for dashboard queries</p>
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
        </div>
      </div>
    </div>
  )
}
