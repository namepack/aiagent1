import type { UIMessage } from "ai"

export interface ChatMessage extends UIMessage {
  timestamp: Date
}

// Helper function to extract text content from UIMessage parts
export function getMessageContent(message: UIMessage): string {
  return message.parts
    .filter(part => part.type === 'text')
    .map(part => part.text)
    .join('')
}

export interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

const STORAGE_KEY = "ai-coding-agent-conversations"

export class ConversationManager {
  static getConversations(): Conversation[] {
    if (typeof window === "undefined") return []

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) return []

      const conversations = JSON.parse(stored) as Conversation[]
      return conversations.map((conv) => ({
        ...conv,
        createdAt: new Date(conv.createdAt),
        updatedAt: new Date(conv.updatedAt),
        messages: conv.messages.map((msg) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        })),
      }))
    } catch (error) {
      console.error("Failed to load conversations:", error)
      return []
    }
  }

  static saveConversations(conversations: Conversation[]): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
    } catch (error) {
      console.error("Failed to save conversations:", error)
    }
  }

  static createConversation(firstMessage?: ChatMessage): Conversation {
    const conversation: Conversation = {
      id: Date.now().toString(),
      title: firstMessage ? getMessageContent(firstMessage).slice(0, 50) + "..." : "New Conversation",
      messages: firstMessage ? [firstMessage] : [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const conversations = this.getConversations()
    conversations.unshift(conversation)
    this.saveConversations(conversations)

    return conversation
  }

  static updateConversation(id: string, updates: Partial<Conversation>): void {
    const conversations = this.getConversations()
    const index = conversations.findIndex((conv) => conv.id === id)

    if (index !== -1) {
      conversations[index] = {
        ...conversations[index],
        ...updates,
        updatedAt: new Date(),
      }
      this.saveConversations(conversations)
    }
  }

  static deleteConversation(id: string): void {
    const conversations = this.getConversations()
    const filtered = conversations.filter((conv) => conv.id !== id)
    this.saveConversations(filtered)
  }

  static addMessage(conversationId: string, message: ChatMessage): void {
    const conversations = this.getConversations()
    const conversation = conversations.find((conv) => conv.id === conversationId)

    if (conversation) {
      conversation.messages.push(message)
      conversation.updatedAt = new Date()

      // Update title if it's the first user message
      if (conversation.messages.length === 1 && message.role === "user") {
        const content = getMessageContent(message)
        conversation.title = content.slice(0, 50) + (content.length > 50 ? "..." : "")
      }

      this.saveConversations(conversations)
    }
  }

  static updateMessage(conversationId: string, messageId: string, updates: Partial<ChatMessage>): void {
    const conversations = this.getConversations()
    const conversation = conversations.find((conv) => conv.id === conversationId)

    if (conversation) {
      const messageIndex = conversation.messages.findIndex((msg) => msg.id === messageId)
      if (messageIndex !== -1) {
        conversation.messages[messageIndex] = {
          ...conversation.messages[messageIndex],
          ...updates,
        }
        conversation.updatedAt = new Date()
        this.saveConversations(conversations)
      }
    }
  }
}
