"use client"

import { useState, useEffect } from "react"
import { Plus, MessageSquare, Trash2, Bot } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuAction,
  useSidebar,
} from "@/components/ui/sidebar"
import { ConversationManager, type Conversation } from "@/lib/chat"
import { cn } from "@/lib/utils"

interface AppSidebarProps {
  onConversationSelect?: (id: string) => void
  currentConversationId?: string
  onNewChat?: () => void
}

export function AppSidebar({ onConversationSelect, currentConversationId, onNewChat }: AppSidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const { isMobile, setOpenMobile } = useSidebar()

  useEffect(() => {
    const loadConversations = () => {
      setConversations(ConversationManager.getConversations())
    }

    loadConversations()

    // Listen for storage changes to update conversations
    const handleStorageChange = () => {
      loadConversations()
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("conversationsUpdated", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("conversationsUpdated", handleStorageChange)
    }
  }, [])

  const handleNewChat = () => {
    if (onNewChat) {
      onNewChat()
    } else {
      const conversation = ConversationManager.createConversation()
      setConversations(ConversationManager.getConversations())
      onConversationSelect?.(conversation.id)
    }
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const handleDeleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    ConversationManager.deleteConversation(id)
    setConversations(ConversationManager.getConversations())

    if (currentConversationId === id) {
      onConversationSelect?.("")
    }
  }

  const handleConversationClick = (id: string) => {
    onConversationSelect?.(id)
    if (isMobile) {
      setOpenMobile(false)
    }
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (days === 0) {
      return "Today"
    } else if (days === 1) {
      return "Yesterday"
    } else if (days < 7) {
      return `${days} days ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <button 
          onClick={handleNewChat}
          className="flex items-center gap-2 px-2 py-3 border-b border-sidebar-border w-full text-left hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors rounded-md"
        >
          <Bot className="h-6 w-6 text-primary" />
          <span className="font-semibold text-lg">AI Coding Agent</span>
        </button>
        <Button
          onClick={handleNewChat}
          className="w-full justify-start gap-2 h-10 mt-3"
          variant="default"
        >
          <Plus className="h-4 w-4" />
          <span className="font-medium">New Chat</span>
        </Button>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Conversations</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {conversations.length === 0 ? (
                <div className="text-center py-8 px-4 text-sidebar-foreground/60">
                  <MessageSquare className="h-8 w-8 mx-auto mb-3 opacity-50" />
                  <p className="text-sm font-medium mb-1">No conversations yet</p>
                  <p className="text-xs opacity-75">Start a new chat to begin</p>
                </div>
              ) : (
                conversations.map((conversation) => (
                  <SidebarMenuItem key={conversation.id} className="mb-2">
                    <SidebarMenuButton
                      onClick={() => handleConversationClick(conversation.id)}
                      isActive={currentConversationId === conversation.id}
                      className="group py-3 px-3 h-auto transition-colors duration-200"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate leading-tight">
                          {conversation.title}
                        </p>
                        <p className="text-xs text-sidebar-foreground/60 mt-0.5">
                          {formatTimestamp(conversation.updatedAt)}
                        </p>
                      </div>
                    </SidebarMenuButton>
                    <SidebarMenuAction
                      onClick={(e) => handleDeleteConversation(conversation.id, e)}
                      className={cn(
                        "opacity-0 group-hover:opacity-100 transition-opacity",
                        "hover:bg-destructive/10 hover:text-destructive"
                      )}
                    >
                      <Trash2 className="h-3 w-3" />
                      <span className="sr-only">Delete conversation</span>
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter>
        <div className="text-xs text-sidebar-foreground/60 text-center p-2">
          AI Coding Agent
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
