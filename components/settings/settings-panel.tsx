"use client"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { X } from "lucide-react"
import { AIProviderSettings } from "./ai-provider-settings"
import { SystemPromptSettings } from "./system-prompt-settings"

interface SettingsPanelProps {
  onClose: () => void
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  return (
    <div className="h-full flex flex-col bg-card">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-semibold text-card-foreground">Settings</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 p-4">
        <Tabs defaultValue="providers" className="h-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="providers">AI Providers</TabsTrigger>
            <TabsTrigger value="prompts">System Prompts</TabsTrigger>
          </TabsList>

          <TabsContent value="providers" className="mt-4">
            <AIProviderSettings />
          </TabsContent>

          <TabsContent value="prompts" className="mt-4">
            <SystemPromptSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
