"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ChatMessages } from "./chat-messages"
import { ChatInput } from "./chat-input"
import { ContextPanel } from "./context-panel"
import { useChat } from "@/hooks/use-chat"
import { useContext } from "@/hooks/use-context"
import { EmptyState } from "./empty-state"

interface ChatInterfaceProps {
  conversationId?: string
}

export function ChatInterface({ conversationId }: ChatInterfaceProps) {
  const [showContext, setShowContext] = useState(false)

  const {
    messages,
    input,
    handleInputChange,
    handleSendMessage,
    isLoading,
    error,
    stop,
    currentConversation,
    loadConversation,
    createNewConversation,
    canSend,
  } = useChat(conversationId)

  const { context, addFile, removeFile, clearContext, optimizeContext, buildContextPrompt } = useContext()

  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId)
    }
    // Clear context when switching conversations
    clearContext()
  }, [conversationId, loadConversation, clearContext])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Optimize context before sending
    await optimizeContext(messages)

    // Add context to the message if available
    const contextPrompt = buildContextPrompt()
    const enhancedInput = contextPrompt ? `${contextPrompt}${input}` : input

    // Send the enhanced message
    handleSendMessage(enhancedInput)
  }

  const handleNewChat = () => {
    createNewConversation()
    clearContext() // Clear context for new conversation
  }

  if (!conversationId && messages.length === 0) {
    return (
      <EmptyState 
        onStartChat={handleNewChat} 
        onSendMessage={handleSendMessage}
        canSend={canSend}
      />
    )
  }

  return (
    <div className="flex h-full overflow-hidden bg-gradient-to-b from-background to-background/95">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full">
        {/* Chat Messages Area */}
        <div className="flex-1 min-h-0">
          <ChatMessages messages={messages} isLoading={isLoading} />
        </div>
        
        {/* Chat Input Area */}
        <div className="shrink-0 relative z-10">
          <div className="absolute inset-x-0 top-0 h-6 bg-gradient-to-t from-background/95 to-transparent pointer-events-none" />
          <ChatInput
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
            canSend={canSend}
            onStop={stop}
            onToggleContext={() => setShowContext(!showContext)}
            contextFileCount={context.files.length}
          />
        </div>
      </div>

      {/* Context Panel */}
      {showContext && (
        <div className="w-80 border-l border-border/50 shrink-0 bg-background/50 backdrop-blur-sm">
          <ContextPanel
            files={context.files}
            tokenCount={context.tokenCount}
            maxTokens={context.maxTokens}
            onAddFile={addFile}
            onRemoveFile={removeFile}
            onClearContext={clearContext}
          />
        </div>
      )}
    </div>
  )
}
