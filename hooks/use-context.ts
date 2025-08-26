"use client"

import { useState, useCallback } from "react"
import { ContextManager, type ConversationContext } from "@/lib/context"
import { useToast } from "./use-toast"

export function useContext() {
  const [context, setContext] = useState<ConversationContext>({
    files: [],
    tokenCount: 0,
    maxTokens: 8000,
  })
  const { toast } = useToast()

  const addFile = useCallback(
    async (file: File) => {
      const validation = ContextManager.validateFile(file)
      if (!validation.valid) {
        toast({
          title: "Invalid File",
          description: validation.error,
          variant: "destructive",
        })
        return null
      }

      try {
        const contextFile = await ContextManager.addFile(file)
        const newTokenCount = context.tokenCount + ContextManager.estimateTokens(contextFile.content)

        setContext((prev) => ({
          ...prev,
          files: [...prev.files, contextFile],
          tokenCount: newTokenCount,
        }))

        toast({
          title: "File Added",
          description: `${file.name} added to context`,
        })

        return contextFile
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to read file",
          variant: "destructive",
        })
        return null
      }
    },
    [context.tokenCount, toast],
  )

  const removeFile = useCallback((fileId: string) => {
    setContext((prev) => {
      const fileToRemove = prev.files.find((f) => f.id === fileId)
      const newFiles = prev.files.filter((f) => f.id !== fileId)
      const newTokenCount = prev.tokenCount - (fileToRemove ? ContextManager.estimateTokens(fileToRemove.content) : 0)

      return {
        ...prev,
        files: newFiles,
        tokenCount: Math.max(0, newTokenCount),
      }
    })
  }, [])

  const clearContext = useCallback(() => {
    setContext({
      files: [],
      tokenCount: 0,
      maxTokens: 8000,
    })
  }, [])

  const optimizeContext = useCallback(
    async (messages: any[]) => {
      const optimized = await ContextManager.optimizeContext(context, messages)
      setContext(optimized)
      return optimized
    },
    [context],
  )

  const buildContextPrompt = useCallback(() => {
    return ContextManager.buildContextPrompt(context)
  }, [context])

  return {
    context,
    addFile,
    removeFile,
    clearContext,
    optimizeContext,
    buildContextPrompt,
  }
}
