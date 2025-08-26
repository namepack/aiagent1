"use client"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Send, Square, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"
import React from "react"

interface ChatInputProps {
  input: string
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  isLoading: boolean
  canSend: boolean
  onStop: () => void
  onToggleContext?: () => void
  contextFileCount?: number
}

export function ChatInput({
  input = "",
  handleInputChange,
  handleSubmit,
  isLoading,
  canSend,
  onStop,
  onToggleContext,
  contextFileCount = 0,
}: ChatInputProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const [isClient, setIsClient] = React.useState(false)

  React.useEffect(() => {
    setIsClient(true)
  }, [])

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      const scrollHeight = textarea.scrollHeight
      const maxHeight = 200 // max-h-[200px] in pixels
      textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`
    }
  }

  React.useEffect(() => {
    adjustTextareaHeight()
  }, [input])

  const handleInputChangeWithResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    handleInputChange(e)
    // Adjust height after state update
    setTimeout(adjustTextareaHeight, 0)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (canSend && input.trim() && !isLoading) {
        handleSubmit(e as any)
      }
    }
  }

  return (
    <div className="border-t border-border bg-background/95 backdrop-blur-sm p-3 sm:p-4 shrink-0 shadow-lg">
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
        <div className="flex gap-2 sm:gap-3 items-end">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChangeWithResize}
              onKeyDown={handleKeyDown}
              placeholder={
                isClient && canSend
                  ? "Ask me anything about coding... (Shift+Enter for new line)"
                  : "Please configure an AI provider in settings first"
              }
              className={cn(
                "min-h-[48px] max-h-[200px] resize-none pr-16 text-sm sm:text-base leading-relaxed",
                "touch-manipulation focus:ring-2 focus:ring-primary/20 transition-all duration-200",
                "border-input/50 bg-background/50 backdrop-blur-sm",
                "placeholder:text-muted-foreground/70",
                "scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent",
              )}
              rows={1}
              disabled={!isClient || !canSend}
              style={{
                scrollBehavior: "smooth",
                overflowY: input.length > 100 ? "auto" : "hidden",
              }}
            />
            {input.length > 0 && (
              <div className="absolute bottom-2 right-2 text-xs text-muted-foreground/60 bg-background/80 px-1 rounded">
                {input.length}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {onToggleContext && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onToggleContext}
                className={cn(
                  "shrink-0 relative h-10 w-10 p-0 rounded-lg",
                  "touch-manipulation active:scale-95 transition-all duration-200",
                  "hover:bg-accent/50 focus:ring-2 focus:ring-primary/20",
                  isClient && contextFileCount > 0 && "text-primary bg-primary/10 hover:bg-primary/20",
                )}
              >
                <Paperclip className="h-4 w-4" />
                {isClient && contextFileCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium animate-in zoom-in-50 duration-200">
                    {contextFileCount}
                  </span>
                )}
              </Button>
            )}

            {isLoading ? (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={onStop}
                className={cn(
                  "shrink-0 h-10 w-10 p-0 rounded-lg",
                  "touch-manipulation active:scale-95 transition-all duration-200 animate-pulse",
                  "focus:ring-2 focus:ring-destructive/20",
                )}
              >
                <Square className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="sm"
                disabled={!isClient || !canSend || !input.trim()}
                className={cn(
                  "shrink-0 h-10 w-10 p-0 rounded-lg",
                  "touch-manipulation active:scale-95 transition-all duration-200",
                  "focus:ring-2 focus:ring-primary/20",
                  (!isClient || !canSend) && "opacity-50 cursor-not-allowed",
                  isClient && canSend && input.trim() && "bg-primary hover:bg-primary/90 shadow-md hover:shadow-lg",
                )}
              >
                <Send className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {isClient && !canSend && (
          <p className="text-xs text-muted-foreground/70 mt-2 text-center animate-in fade-in-50 duration-300">
            Configure an AI provider in settings to start chatting
          </p>
        )}
      </form>
    </div>
  )
}
