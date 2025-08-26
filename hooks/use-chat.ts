"use client"

import type React from "react"

import { useState, useCallback, useEffect } from "react"
import { useChat as useAIChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { useSettings } from "./use-settings"
import { ConversationManager, type ChatMessage, type Conversation, getMessageContent } from "@/lib/chat"
import { useToast } from "./use-toast"

export function useChat(conversationId?: string) {
  const { settings } = useSettings()
  const { toast } = useToast()
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [historicalMessages, setHistoricalMessages] = useState<ChatMessage[]>([])

  const selectedProvider = settings.providers.find((p) => p.id === settings.selectedProvider)
  const selectedPrompt = settings.systemPrompts.find((p) => p.id === settings.selectedPrompt)

  // Load conversation when conversationId changes
  useEffect(() => {
    if (conversationId) {
      const conversations = ConversationManager.getConversations()
      const conversation = conversations.find((conv) => conv.id === conversationId)
      if (conversation) {
        setCurrentConversation(conversation)
        setHistoricalMessages(conversation.messages || [])
      }
    } else {
      setCurrentConversation(null)
      setHistoricalMessages([])
    }
  }, [conversationId])

  // Listen for new chat events to reset state
  useEffect(() => {
    const handleNewChatStarted = () => {
      setCurrentConversation(null)
      setHistoricalMessages([])
      setInput('')
    }

    const handleConversationCreated = (event: CustomEvent) => {
      const { conversationId: newConversationId } = event.detail
      // Load the newly created conversation
      const conversations = ConversationManager.getConversations()
      const newConversation = conversations.find(c => c.id === newConversationId)
      if (newConversation) {
        setCurrentConversation(newConversation)
        setHistoricalMessages(newConversation.messages)
      }
    }

    window.addEventListener('newChatStarted', handleNewChatStarted)
    window.addEventListener('conversationCreated', handleConversationCreated as EventListener)
    return () => {
      window.removeEventListener('newChatStarted', handleNewChatStarted)
      window.removeEventListener('conversationCreated', handleConversationCreated as EventListener)
    }
  }, [])

  console.log('Debug - Initializing useAIChat with settings:', { provider: selectedProvider, model: selectedProvider?.selectedModel })
  
  const {
    messages,
    sendMessage,
    status,
    error: aiError,
    stop,
  } = useAIChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: {
        provider: selectedProvider,
        model: selectedProvider?.selectedModel,
        systemPrompt: selectedPrompt?.content,
      },
    }),
    onError: (error) => {
      console.error("Chat error:", error)
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      })
    },
    onFinish: (options) => {
      console.log('Debug - onFinish called with:', options)
      console.log('Debug - onFinish message:', options.message)
      
      // Get the most recent conversation from localStorage to ensure we have the latest state
      const conversations = ConversationManager.getConversations()
      
      // Try multiple strategies to find the correct conversation:
      // 1. Use conversationId if provided
      // 2. Use the most recent conversation (likely the one we just created)
      // 3. Use currentConversation as fallback
      let activeConversation = null
      
      if (conversationId) {
        activeConversation = conversations.find(c => c.id === conversationId)
      }
      
      if (!activeConversation && conversations.length > 0) {
        // For new conversations, the most recent one is likely the target
        activeConversation = conversations[0] // conversations are stored with newest first
      }
      
      if (!activeConversation) {
        activeConversation = currentConversation
      }
      
      if (activeConversation) {
        const chatMessage: ChatMessage = {
          id: options.message.id,
          role: options.message.role,
          parts: options.message.parts,
          timestamp: new Date(),
        }
        console.log('Debug - Saving AI message to conversation:', activeConversation.id, chatMessage)
        ConversationManager.addMessage(activeConversation.id, chatMessage)
        
        // Update the current conversation state with the latest data
        const updatedConversations = ConversationManager.getConversations()
        const updatedConv = updatedConversations.find(c => c.id === activeConversation.id)
        if (updatedConv) {
          setCurrentConversation(updatedConv)
          setHistoricalMessages(updatedConv.messages)
        }
        
        console.log('Debug - Conversation after saving AI response:', updatedConv)
        console.log('Debug - localStorage content:', localStorage.getItem('ai-coding-agent-conversations'))

        // Dispatch custom event to update sidebar
        window.dispatchEvent(new CustomEvent("conversationsUpdated"))
      } else {
        console.log('Debug - No conversation found to save AI response to')
      }
    },
  })
  
  console.log('Debug - useAIChat initialized, messages:', messages)

  // Update AI SDK messages when conversation changes
  useEffect(() => {
    if (conversationId) {
      const conversation = ConversationManager.getConversations().find(c => c.id === conversationId)
      if (conversation) {
        console.log('Debug - Loading conversation messages into AI SDK:', conversation.messages)
        setHistoricalMessages(conversation.messages)
        setCurrentConversation(conversation)
      } else {
        console.log('Debug - New conversation, clearing messages')
        setHistoricalMessages([])
        setCurrentConversation(null)
      }
    } else {
      setHistoricalMessages([])
      setCurrentConversation(null)
    }
  }, [conversationId])

  const loadConversation = useCallback(
    (id: string) => {
      console.log('Debug - Loading conversation:', id)
      const conversations = ConversationManager.getConversations()
      const conversation = conversations.find((conv) => conv.id === id)

      if (conversation) {
        console.log('Debug - Found conversation with messages:', conversation.messages)
        setCurrentConversation(conversation)
        setHistoricalMessages(conversation.messages || [])
      } else {
        console.log('Debug - Conversation not found')
      }
    },
    [],
  )

  const createNewConversation = useCallback(() => {
    const conversation = ConversationManager.createConversation()
    setCurrentConversation(conversation)
    setHistoricalMessages([])

    // Dispatch custom event to update sidebar
    window.dispatchEvent(new CustomEvent("conversationsUpdated"))

    return conversation
  }, [])



  const deleteConversation = useCallback(
    (id: string) => {
      ConversationManager.deleteConversation(id)
      if (currentConversation?.id === id) {
        setCurrentConversation(null)
        setHistoricalMessages([])
      }

      // Dispatch custom event to update sidebar
      window.dispatchEvent(new CustomEvent("conversationsUpdated"))
    },
    [currentConversation],
  )

  // Manage input state locally since AI SDK v5 doesn't manage it
  const [input, setInput] = useState('')
  
  // Create a wrapper for handleInputChange to maintain compatibility
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement> | string) => {
      // Handle both event object and string value
      const value = typeof e === 'string' ? e : e.target.value
      setInput(value)
    },
    [],
  )

  // Create a wrapper for handleSendMessage to maintain compatibility
  const handleSendMessage = useCallback(
    async (messageText?: string) => {
      const textToSend = messageText || input.trim()
      
      if (!textToSend) return
      
      let conversationToUse = currentConversation
      
      if (!conversationToUse) {
        // Create a new conversation if none exists
        conversationToUse = createNewConversation()
        setCurrentConversation(conversationToUse)
        
        // Navigate to the new conversation URL
        if (typeof window !== 'undefined') {
          window.history.pushState({}, '', `/chat/${conversationToUse.id}`)
          // Dispatch a custom event to notify components of the URL change
          window.dispatchEvent(new CustomEvent('conversationCreated', { 
            detail: { conversationId: conversationToUse.id } 
          }))
        }
      }
      
      // Add user message to conversation before sending
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        parts: [{ type: 'text', text: textToSend }],
        timestamp: new Date(),
      }
      ConversationManager.addMessage(conversationToUse.id, userMessage)
      window.dispatchEvent(new CustomEvent("conversationsUpdated"))
      
      // Call the AI SDK's sendMessage
      sendMessage({ text: textToSend })
      
      // Clear input after sending
      setInput('')
    },
    [input, currentConversation, sendMessage, createNewConversation]
  )

  // Use AI SDK messages if available, otherwise fall back to historical messages
  const allMessages = messages.length > 0 ? messages : historicalMessages
  console.log('Debug - AI SDK messages:', messages)
  console.log('Debug - Historical messages:', historicalMessages)
  console.log('Debug - Returning messages from useChat:', allMessages)

  const isLoading = status === 'submitted' || status === 'streaming'

  return {
    messages: allMessages,
    input,
    handleInputChange,
    handleSendMessage,
    isLoading,
    error: aiError,
    reload: () => {}, // Note: reload functionality may need to be implemented differently in v5
    stop,
     currentConversation,
    loadConversation,
    createNewConversation,
    deleteConversation,
    canSend: !!selectedProvider && !!selectedProvider.selectedModel && !isLoading,
  }
}
