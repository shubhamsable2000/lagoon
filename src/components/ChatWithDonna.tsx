
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, Send } from "lucide-react"
import { useState } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

interface Message {
  content: string
  isUser: boolean
  timestamp: Date
}

export function ChatWithDonna() {
  const [messages, setMessages] = useState<Message[]>([
    {
      content: "Hi! I'm Donna, your AI assistant. I can help you with:\n\n• Finding case numbers\n• Checking application status\n• Understanding dashboard data\n• Answering general questions\n\nHow can I assist you today?",
      isUser: false,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")

  const handleSendMessage = () => {
    if (!input.trim()) return

    // Add user message
    const userMessage: Message = {
      content: input,
      isUser: true,
      timestamp: new Date(),
    }
    
    setMessages((prev) => [...prev, userMessage])
    setInput("")

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        content: "I understand your question. Let me help you with that. As your assistant, I aim to provide accurate and helpful information about your dashboard and business operations.",
        isUser: false,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiResponse])
    }, 1000)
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
        <Accordion type="single" collapsible className="space-y-4">
          {messages.map((message, index) => (
            <AccordionItem 
              key={index} 
              value={`message-${index}`}
              className={`border-none ${message.isUser ? "ml-auto" : ""}`}
            >
              <AccordionTrigger 
                className={`rounded-lg p-3 text-left hover:no-underline ${
                  message.isUser
                    ? "bg-primary text-primary-foreground ml-auto"
                    : "bg-gray-800 text-white"
                }`}
              >
                <p className="text-sm line-clamp-1">{message.content}</p>
              </AccordionTrigger>
              <AccordionContent>
                <div className={`mt-2 rounded-lg p-3 ${
                  message.isUser
                    ? "bg-primary/90 text-primary-foreground"
                    : "bg-gray-800/90 text-white"
                }`}>
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <span className="text-xs opacity-70 mt-2 block">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </ScrollArea>

      <div className="p-4 border-t border-gray-800">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") handleSendMessage()
            }}
            placeholder="Ask anything..."
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
          />
          <Button onClick={handleSendMessage} size="icon" className="bg-primary hover:bg-primary/90">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
