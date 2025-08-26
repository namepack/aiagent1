"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Paperclip, X, FileText, Code, FileJson, File, Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ContextFile } from "@/lib/context"

interface ContextPanelProps {
  files: ContextFile[]
  tokenCount: number
  maxTokens: number
  onAddFile: (file: File) => Promise<ContextFile | null>
  onRemoveFile: (fileId: string) => void
  onClearContext: () => void
}

export function ContextPanel({
  files,
  tokenCount,
  maxTokens,
  onAddFile,
  onRemoveFile,
  onClearContext,
}: ContextPanelProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getFileIcon = (type: ContextFile["type"]) => {
    switch (type) {
      case "code":
        return Code
      case "json":
        return FileJson
      case "text":
      case "markdown":
        return FileText
      default:
        return File
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    for (const file of droppedFiles) {
      await onAddFile(file)
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    for (const file of selectedFiles) {
      await onAddFile(file)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const tokenUsagePercentage = (tokenCount / maxTokens) * 100

  return (
    <Card className="h-full flex flex-col border-0 rounded-none shadow-none">
      <CardHeader className="pb-3 px-3 sm:px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Context Files</CardTitle>
          {files.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearContext}
              className={cn(
                "text-xs h-7 px-2",
                "touch-manipulation active:scale-95 transition-all duration-200 hover:bg-destructive/10 hover:text-destructive",
              )}
            >
              Clear All
            </Button>
          )}
        </div>

        {/* Token Usage */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Token Usage</span>
            <span className="font-mono">
              {tokenCount.toLocaleString()} / {maxTokens.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
            <div
              className={cn(
                "h-2 rounded-full transition-all duration-500 ease-out",
                tokenUsagePercentage > 90
                  ? "bg-destructive shadow-sm"
                  : tokenUsagePercentage > 70
                    ? "bg-yellow-500 shadow-sm"
                    : "bg-primary shadow-sm",
              )}
              style={{ width: `${Math.min(tokenUsagePercentage, 100)}%` }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-3 space-y-3">
        {/* File Upload Area */}
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-3 sm:p-4 text-center transition-all duration-200 cursor-pointer",
            isDragOver
              ? "border-primary bg-primary/5 scale-[1.02] shadow-sm"
              : "border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/30",
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload
            className={cn(
              "h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2 transition-colors duration-200",
              isDragOver ? "text-primary" : "text-muted-foreground",
            )}
          />
          <p className="text-xs text-muted-foreground font-medium">
            {isDragOver ? "Drop files here" : "Drop files here or click to upload"}
          </p>
          <p className="text-xs text-muted-foreground/60 mt-1">Supports code, text, JSON, markdown</p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
          accept=".txt,.js,.ts,.jsx,.tsx,.py,.java,.cpp,.c,.cs,.php,.rb,.go,.rs,.swift,.kt,.md,.json,.css,.html,.xml,.log"
        />

        {/* Files List */}
        <ScrollArea className="flex-1">
          <div className="space-y-2">
            {files.map((file) => {
              const IconComponent = getFileIcon(file.type)
              return (
                <div
                  key={file.id}
                  className={cn(
                    "group flex items-start gap-2 p-2 rounded-md border bg-card transition-all duration-200",
                    "hover:bg-accent/50 hover:shadow-sm hover:border-accent-foreground/20",
                  )}
                >
                  <IconComponent className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{file.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs px-1.5 py-0 h-5">
                        {file.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-mono">{formatFileSize(file.size)}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "opacity-0 group-hover:opacity-100 h-6 w-6 p-0 shrink-0 transition-all duration-200",
                      "touch-manipulation active:scale-90 hover:bg-destructive/10 hover:text-destructive",
                    )}
                    onClick={() => onRemoveFile(file.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )
            })}

            {files.length === 0 && (
              <div className="text-center py-6 text-muted-foreground animate-in fade-in-50 duration-500">
                <Paperclip className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-medium">No context files</p>
                <p className="text-xs opacity-60">Add files to provide context</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
