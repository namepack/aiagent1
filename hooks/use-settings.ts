"use client"

import { useState, useEffect } from "react"
import { StorageManager, type AppSettings, type AIProvider, type SystemPrompt } from "@/lib/storage"

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => StorageManager.getSettings())
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadedSettings = StorageManager.getSettings()
    console.log('Debug - Loaded settings:', loadedSettings)
    setSettings(loadedSettings)
    setIsLoading(false)
  }, [])

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings)
    StorageManager.saveSettings(newSettings)
  }

  const addProvider = (provider: Omit<AIProvider, "id">) => {
    const newProvider = StorageManager.addProvider(provider)
    setSettings(StorageManager.getSettings())
    return newProvider
  }

  const updateProvider = (id: string, updates: Partial<AIProvider>) => {
    StorageManager.updateProvider(id, updates)
    setSettings(StorageManager.getSettings())
  }

  const removeProvider = (id: string) => {
    StorageManager.removeProvider(id)
    setSettings(StorageManager.getSettings())
  }

  const addSystemPrompt = (prompt: Omit<SystemPrompt, "id" | "isDefault">) => {
    const newPrompt = StorageManager.addSystemPrompt(prompt)
    setSettings(StorageManager.getSettings())
    return newPrompt
  }

  const updateSystemPrompt = (id: string, updates: Partial<SystemPrompt>) => {
    StorageManager.updateSystemPrompt(id, updates)
    setSettings(StorageManager.getSettings())
  }

  const removeSystemPrompt = (id: string) => {
    StorageManager.removeSystemPrompt(id)
    setSettings(StorageManager.getSettings())
  }

  const setSelectedProvider = (providerId: string) => {
    console.log('Debug - Setting selected provider:', providerId)
    StorageManager.setSelectedProvider(providerId)
    const updatedSettings = StorageManager.getSettings()
    console.log('Debug - Updated settings after provider selection:', updatedSettings)
    setSettings(updatedSettings)
  }

  const setSelectedPrompt = (promptId: string) => {
    StorageManager.setSelectedPrompt(promptId)
    setSettings(StorageManager.getSettings())
  }

  return {
    settings,
    isLoading,
    updateSettings,
    addProvider,
    updateProvider,
    removeProvider,
    addSystemPrompt,
    updateSystemPrompt,
    removeSystemPrompt,
    setSelectedProvider,
    setSelectedPrompt,
  }
}
