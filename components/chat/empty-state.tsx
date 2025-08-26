"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Bot, MessageSquare, Settings, Zap, Send } from "lucide-react"
import { cn } from "@/lib/utils"
import React from "react"

interface EmptyStateProps {
  onStartChat: () => void
  onSendMessage?: (message: string) => void
  canSend?: boolean
}

export function EmptyState({ onStartChat, onSendMessage, canSend = false }: EmptyStateProps) {
  const [input, setInput] = React.useState("")
  const [isClient, setIsClient] = React.useState(false)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  React.useEffect(() => {
    setIsClient(true)
  }, [])
  const suggestions = [
    {
      icon: MessageSquare,
      title: "Code Review",
      description: "Help me review this React component for best practices",
      prompt: "Help me review this React component for best practices and suggest improvements"
    },
    {
      icon: Zap,
      title: "Debug Issue",
      description: "I'm getting an error in my Next.js application",
      prompt: "I'm getting an error in my Next.js application. Can you help me debug it?"
    },
    {
      icon: Settings,
      title: "Architecture",
      description: "Design a scalable backend architecture for my app",
      prompt: "Help me design a scalable backend architecture for my application"
    },
  ]

  const additionalExamples = [
    "Explain this TypeScript error and how to fix it",
    "Help me optimize this React component for performance",
    "Write unit tests for this function",
    "Convert this JavaScript code to TypeScript",
    "Review my API design and suggest improvements",
    "Help me implement authentication in Next.js"
  ]

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      const scrollHeight = textarea.scrollHeight
      const maxHeight = 120
      textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`
    }
  }

  React.useEffect(() => {
    adjustTextareaHeight()
  }, [input])

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    setTimeout(adjustTextareaHeight, 0)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && onSendMessage) {
      onSendMessage(input.trim())
      setInput("")
    }
  }

  const handleSuggestionClick = (prompt: string) => {
    if (onSendMessage) {
      onSendMessage(prompt)
    } else {
      setInput(prompt)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (input.trim() && onSendMessage) {
        handleSubmit(e as any)
      }
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-2xl mx-auto text-center space-y-6 sm:space-y-8 animate-in fade-in-50 duration-700">
        {/* Welcome Section */}
        <div className="space-y-6">
          <div className="flex justify-center">
            <div
              className={cn(
                "h-16 w-16 sm:h-20 sm:w-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center",
                "animate-in zoom-in-50 duration-500 shadow-xl ring-2 ring-primary/20 hover:ring-primary/30 transition-all",
              )}
            >
              <Bot className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
              Welcome to AI Coding Agent
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Your intelligent coding assistant with context awareness and customizable AI providers. 
              Ask me anything about coding, debugging, architecture, or best practices.
            </p>
          </div>
        </div>

        {/* Chat Input */}
        <div className="w-full max-w-2xl mx-auto animate-in slide-in-from-bottom-4 duration-700 delay-200">
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={isClient ? (canSend ? "Message AI Coding Agent..." : "Configure an AI provider in settings to start chatting") : "Message AI Coding Agent..."}
                className={cn(
                  "min-h-[40px] max-h-[120px] resize-none pr-12 text-sm leading-normal px-3 py-2",
                  "border border-input bg-background rounded-lg",
                  "focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all duration-200",
                  "placeholder:text-muted-foreground",
                )}
                rows={1}
                disabled={isClient ? !canSend : false}
              />
              <Button
                type="submit"
                size="sm"
                disabled={isClient ? (!canSend || !input.trim()) : true}
                className={cn(
                  "absolute bottom-1 right-1 h-8 w-8 p-0 rounded-md",
                  "transition-all duration-200",
                  isClient && canSend && input.trim() && "bg-primary hover:bg-primary/90",
                  (!isClient || !canSend || !input.trim()) && "opacity-50 cursor-not-allowed",
                )}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>
          {isClient && !canSend && (
            <p className="text-xs text-muted-foreground/70 mt-2 text-center animate-in fade-in-50 duration-300">
              Configure an AI provider in settings to start chatting
            </p>
          )}
        </div>

        {/* Main Suggestions */}
        <div className="grid gap-4 sm:grid-cols-3 animate-in slide-in-from-bottom-4 duration-700 delay-400">
          {suggestions.map((suggestion, index) => (
            <Card
              key={index}
              className={cn(
                "cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.03] active:scale-[0.97]",
                "touch-manipulation border-border/50 hover:border-primary/30 hover:bg-accent/20",
                "animate-in slide-in-from-bottom-2 duration-500 group",
                "bg-gradient-to-br from-background to-background/50 backdrop-blur-sm",
              )}
              style={{ animationDelay: `${500 + index * 100}ms` }}
              onClick={() => handleSuggestionClick(suggestion.prompt)}
            >
              <CardContent className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <suggestion.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base">{suggestion.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{suggestion.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Examples */}
        <div className="animate-in slide-in-from-bottom-4 duration-700 delay-700">
          <h3 className="text-sm font-medium text-muted-foreground mb-3 text-center">Or try these examples:</h3>
          <div className="flex flex-wrap gap-2 justify-center max-w-3xl mx-auto">
            {additionalExamples.map((example, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(example)}
                className={cn(
                  "px-3 py-2 text-xs sm:text-sm rounded-full border border-border/50",
                  "bg-background/50 hover:bg-accent/50 hover:border-accent-foreground/30",
                  "transition-all duration-200 hover:scale-105 active:scale-95",
                  "touch-manipulation animate-in fade-in-50 duration-300",
                )}
                style={{ animationDelay: `${800 + index * 50}ms` }}
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Alternative Start Button */}
        {isClient && !canSend && (
          <div className="animate-in slide-in-from-bottom-4 duration-700 delay-600">
            <Button
              onClick={onStartChat}
              size="lg"
              className={cn(
                "px-6 sm:px-8 h-11 sm:h-12 text-sm sm:text-base font-medium",
                "touch-manipulation active:scale-95 transition-all duration-200 shadow-md hover:shadow-lg",
              )}
            >
              Configure AI Provider
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
