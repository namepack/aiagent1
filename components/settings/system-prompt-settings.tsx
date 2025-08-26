"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, Edit2, Save, X } from "lucide-react"
import { useSettings } from "@/hooks/use-settings"
import { useToast } from "@/hooks/use-toast"
import type { SystemPrompt } from "@/lib/storage"

export function SystemPromptSettings() {
  const { settings, addSystemPrompt, updateSystemPrompt, removeSystemPrompt, setSelectedPrompt } = useSettings()
  const { toast } = useToast()

  const [isAddingPrompt, setIsAddingPrompt] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<string | null>(null)
  const [newPrompt, setNewPrompt] = useState({ name: "", content: "" })
  const [editContent, setEditContent] = useState("")

  const handleAddPrompt = () => {
    if (!newPrompt.name.trim() || !newPrompt.content.trim()) {
      toast({
        title: "Validation Error",
        description: "Both name and content are required",
        variant: "destructive",
      })
      return
    }

    const prompt = addSystemPrompt(newPrompt)

    toast({
      title: "Prompt Added",
      description: `Successfully added "${prompt.name}"`,
    })

    setNewPrompt({ name: "", content: "" })
    setIsAddingPrompt(false)
  }

  const handleEditPrompt = (prompt: SystemPrompt) => {
    setEditingPrompt(prompt.id)
    setEditContent(prompt.content)
  }

  const handleSaveEdit = (promptId: string) => {
    if (!editContent.trim()) {
      toast({
        title: "Validation Error",
        description: "Content cannot be empty",
        variant: "destructive",
      })
      return
    }

    updateSystemPrompt(promptId, { content: editContent })

    toast({
      title: "Prompt Updated",
      description: "Successfully updated the prompt",
    })

    setEditingPrompt(null)
    setEditContent("")
  }

  const handleCancelEdit = () => {
    setEditingPrompt(null)
    setEditContent("")
  }

  const handleDeletePrompt = (prompt: SystemPrompt) => {
    if (prompt.isDefault) {
      toast({
        title: "Cannot Delete",
        description: "Default prompts cannot be deleted",
        variant: "destructive",
      })
      return
    }

    removeSystemPrompt(prompt.id)

    toast({
      title: "Prompt Deleted",
      description: `Deleted "${prompt.name}"`,
    })
  }

  return (
    <div className="space-y-4">
      {/* Current Prompts */}
      {settings.systemPrompts.map((prompt) => (
        <Card key={prompt.id} className={prompt.id === settings.selectedPrompt ? "ring-2 ring-primary" : ""}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{prompt.name}</CardTitle>
                {prompt.isDefault && (
                  <Badge variant="secondary" className="text-xs">
                    Default
                  </Badge>
                )}
                {prompt.id === settings.selectedPrompt && (
                  <Badge variant="default" className="text-xs">
                    Active
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1">
                {!prompt.isDefault && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditPrompt(prompt)}
                      disabled={editingPrompt === prompt.id}
                    >
                      <Edit2 className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeletePrompt(prompt)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {editingPrompt === prompt.id ? (
              <div className="space-y-3">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="min-h-[120px] text-sm"
                  placeholder="Enter prompt content..."
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleSaveEdit(prompt.id)}>
                    <Save className="h-3 w-3 mr-1" />
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                    <X className="h-3 w-3 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md max-h-32 overflow-y-auto">
                  {prompt.content}
                </div>
                <Button
                  variant={prompt.id === settings.selectedPrompt ? "secondary" : "outline"}
                  size="sm"
                  className="w-full"
                  onClick={() => setSelectedPrompt(prompt.id)}
                >
                  {prompt.id === settings.selectedPrompt ? "Active" : "Use This Prompt"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Add New Prompt */}
      {isAddingPrompt ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Custom Prompt</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prompt-name">Prompt Name</Label>
              <Input
                id="prompt-name"
                value={newPrompt.name}
                onChange={(e) => setNewPrompt((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Code Review Agent, Debug Helper"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prompt-content">Prompt Content</Label>
              <Textarea
                id="prompt-content"
                value={newPrompt.content}
                onChange={(e) => setNewPrompt((prev) => ({ ...prev, content: e.target.value }))}
                placeholder="Enter your system prompt..."
                className="min-h-[150px]"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddPrompt} className="flex-1">
                Add Prompt
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddingPrompt(false)
                  setNewPrompt({ name: "", content: "" })
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button variant="outline" onClick={() => setIsAddingPrompt(true)} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Custom Prompt
        </Button>
      )}
    </div>
  )
}
