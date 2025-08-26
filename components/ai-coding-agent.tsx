"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ChatInterface } from "./chat/chat-interface"
import { SettingsPanel } from "./settings/settings-panel"
import { Header } from "./layout/header"
import { AppSidebar } from "./layout/sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

interface AICodingAgentProps {
  conversationId?: string
}

export function AICodingAgent({ conversationId: propConversationId }: AICodingAgentProps = {}) {
  const router = useRouter()
  const [showSettings, setShowSettings] = useState(false)
  const [currentConversationId, setCurrentConversationId] = useState<string>(propConversationId || "")  
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // Update current conversation ID when prop changes
  useEffect(() => {
    if (propConversationId) {
      setCurrentConversationId(propConversationId)
    }
  }, [propConversationId])

  // Listen for conversation creation events
  useEffect(() => {
    const handleConversationCreated = (event: CustomEvent) => {
      const { conversationId } = event.detail
      setCurrentConversationId(conversationId)
    }

    window.addEventListener('conversationCreated', handleConversationCreated as EventListener)
    return () => {
      window.removeEventListener('conversationCreated', handleConversationCreated as EventListener)
    }
  }, [])

  const handleConversationSelect = (id: string) => {
    setCurrentConversationId(id)
    router.push(`/chat/${id}`)
  }

  const handleNewChat = () => {
    setCurrentConversationId("")
    // Clear any existing conversation state
    window.dispatchEvent(new CustomEvent("newChatStarted"))
    router.push("/")
  }

  const handleSettingsToggle = () => {
    setShowSettings(!showSettings)
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background w-full">
        {/* Sidebar */}
        <AppSidebar
          onConversationSelect={handleConversationSelect}
          currentConversationId={currentConversationId}
          onNewChat={handleNewChat}
        />

        {/* Main Content */}
        <SidebarInset className="flex-1 flex flex-col min-w-0">
          <Header onSettingsToggle={handleSettingsToggle} />

          <div className="flex-1 flex relative">
            {/* Chat Interface */}
            <div className="flex-1 flex flex-col">
              <ChatInterface conversationId={currentConversationId} />
            </div>

            {/* Settings Panel */}
            <div
              className={cn(
                "transition-all duration-300 ease-in-out border-l border-border bg-background",
                showSettings ? "w-80 opacity-100 translate-x-0" : "w-0 opacity-0 translate-x-full overflow-hidden",
                isMobile && showSettings && "absolute inset-y-0 right-0 z-30 w-full max-w-sm shadow-xl",
              )}
            >
              {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
            </div>

            {/* Mobile settings overlay */}
            {isMobile && showSettings && (
              <div className="absolute inset-0 bg-black/50 z-20" onClick={() => setShowSettings(false)} />
            )}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
