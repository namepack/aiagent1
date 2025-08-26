"use client"

import { useEffect, useRef, useCallback, useMemo } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bot, User, Copy, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { getMessageContent } from "@/lib/chat"
import type { UIMessage } from "ai"

interface ChatMessagesProps {
  messages: UIMessage[]
  isLoading?: boolean
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const { toast } = useToast()
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const lastMessageCountRef = useRef(messages.length)
  const isUserScrollingRef = useRef(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  // Smooth scroll to bottom only when new messages are added
  useEffect(() => {
    const shouldAutoScroll = messages.length > lastMessageCountRef.current || isLoading
    
    if (shouldAutoScroll && !isUserScrollingRef.current) {
      // Use requestAnimationFrame for smoother scrolling
      requestAnimationFrame(() => {
        messagesEndRef.current?.scrollIntoView({ 
          behavior: "smooth",
          block: "end"
        })
      })
    }
    
    lastMessageCountRef.current = messages.length
  }, [messages.length, isLoading])

  // Handle scroll events to detect user scrolling
  const handleScroll = useCallback(() => {
    isUserScrollingRef.current = true
    
    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current)
    }
    
    // Reset user scrolling flag after a delay
    scrollTimeoutRef.current = setTimeout(() => {
      isUserScrollingRef.current = false
    }, 1000)
  }, [])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  const copyToClipboard = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      toast({
        title: "Copied",
        description: "Message copied to clipboard",
      })
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Could not copy to clipboard",
        variant: "destructive",
      })
    }
  }

  // Use the helper function from lib/chat.ts
  const getContent = useCallback((message: UIMessage): string => {
    return getMessageContent(message)
  }, [])

  const formatContent = useCallback((content: string) => {
    // Basic markdown-like formatting for code blocks
    const parts = content.split(/(```[\s\S]*?```|`[^`]+`)/g)

    return parts.map((part, index) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        const code = part.slice(3, -3).trim()
        const lines = code.split("\n")
        const language = lines[0]?.match(/^\w+$/) ? lines.shift() : ""
        const codeContent = lines.join("\n")

        return (
          <div key={index} className="my-4 rounded-lg border bg-muted/50 overflow-hidden">
            {language && (
              <div className="px-3 sm:px-4 py-2 text-xs text-muted-foreground border-b bg-muted/30 font-mono">
                {language}
              </div>
            )}
            <pre className="p-3 sm:p-4 overflow-x-auto text-sm">
              <code className="font-mono">{codeContent}</code>
            </pre>
          </div>
        )
      } else if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={index} className="px-1.5 py-0.5 rounded bg-muted text-sm font-mono">
            {part.slice(1, -1)}
          </code>
        )
      }
      return <span key={index}>{part}</span>
    })
  }, [])

  // Memoize messages to prevent unnecessary re-renders
  const memoizedMessages = useMemo(() => messages, [messages])

  return (
    <ScrollArea 
      ref={scrollAreaRef} 
      className="flex-1 p-3 sm:p-4" 
      onScrollCapture={handleScroll}
    >
      <div className="space-y-6 sm:space-y-8 max-w-4xl mx-auto pb-8">
        {memoizedMessages.map((message, index) => (
          <div
            key={message.id || index}
            className={cn(
              "flex gap-3 sm:gap-4 group animate-in fade-in-50 slide-in-from-bottom-2 duration-300",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
            style={{ animationDelay: `${Math.min(index * 50, 500)}ms` }}
          >
            {message.role === "assistant" && (
              <Avatar className="h-8 w-8 sm:h-9 sm:w-9 bg-primary shrink-0 mt-1 shadow-md ring-2 ring-primary/20">
                <AvatarFallback>
                  <Bot className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-primary-foreground" />
                </AvatarFallback>
              </Avatar>
            )}

            <div
              className={cn(
                "relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 sm:px-5 py-3 sm:py-4 transition-all duration-200",
                message.role === "user"
                  ? "bg-primary text-primary-foreground shadow-lg hover:shadow-xl"
                  : "bg-background text-foreground border border-border/50 shadow-sm hover:shadow-md hover:border-border",
              )}
            >
              <div className="text-sm sm:text-base leading-relaxed">
                {message.role === "assistant" ? formatContent(getContent(message)) : getContent(message)}
              </div>

              {/* Message Actions */}
              <div className="absolute -top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0">
                <div className="flex gap-1 bg-background border rounded-lg shadow-lg p-1.5 backdrop-blur-sm">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-7 w-7 p-0 hover:bg-accent rounded-md",
                      "touch-manipulation active:scale-90 transition-all duration-150",
                    )}
                    onClick={() => copyToClipboard(getContent(message))}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  {message.role === "assistant" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "h-7 w-7 p-0 hover:bg-accent rounded-md",
                        "touch-manipulation active:scale-90 transition-all duration-150",
                      )}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {message.role === "user" && (
              <Avatar className="h-8 w-8 sm:h-9 sm:w-9 bg-secondary shrink-0 mt-1 shadow-md ring-2 ring-secondary/20">
                <AvatarFallback>
                  <User className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-secondary-foreground" />
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex gap-3 sm:gap-4 justify-start animate-in fade-in-50 duration-200">
            <Avatar className="h-8 w-8 sm:h-9 sm:w-9 bg-primary shrink-0 mt-1 shadow-md ring-2 ring-primary/20">
              <AvatarFallback>
                <Bot className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-primary-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="bg-background text-foreground border border-border/50 rounded-2xl px-4 sm:px-5 py-3 sm:py-4 max-w-[85%] sm:max-w-[75%] shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                </div>
                <span className="text-sm sm:text-base text-muted-foreground">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  )
}
