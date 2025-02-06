
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send } from "lucide-react"
import { useState } from "react"
import { useChat } from "@/hooks/useChat"
import ReactMarkdown from "react-markdown"

export function ChatWithDonna() {
  const [input, setInput] = useState("")
  const {
    messages,
    isLoadingResponse,
    loadingMessages,
    loadingMessageIndex,
    handleSendMessage,
    showWelcome
  } = useChat();

  const handleSubmit = () => {
    if (!input.trim()) return
    handleSendMessage(input);
    setInput("");
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-lg font-semibold text-white">Ask Donna</h2>
        <p className="text-sm text-gray-400 mt-2">Your AI immigration assistant</p>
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
                <ReactMarkdown className="text-sm whitespace-pre-wrap prose prose-invert max-w-none">
                  {message.text}
                </ReactMarkdown>
              </div>
            </div>
          ))}
          {isLoadingResponse && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-lg p-3 bg-gray-800 text-white">
                <p className="text-sm">{loadingMessages[loadingMessageIndex]}</p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-gray-800">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") handleSubmit()
            }}
            placeholder="Ask anything..."
            className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
          />
          <Button 
            onClick={handleSubmit} 
            size="icon" 
            className="bg-primary hover:bg-primary/90"
            disabled={isLoadingResponse}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
