"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Trash2, Plus, Loader2, CheckCircle, RefreshCw } from "lucide-react"
import { useSettings } from "@/hooks/use-settings"
import { fetchAvailableModels, validateProviderConfig, testProviderConnection, normalizeGoogleAIUrl } from "@/lib/ai-providers"
import { useToast } from "@/hooks/use-toast"
import type { AIProvider } from "@/lib/storage"

export function AIProviderSettings() {
  const { settings, addProvider, updateProvider, removeProvider, setSelectedProvider } = useSettings()
  const { toast } = useToast()

  const [isAddingProvider, setIsAddingProvider] = useState(false)
  const [newProvider, setNewProvider] = useState({
    name: "",
    baseUrl: "",
    apiKey: "",
  })
  const [isLoadingModels, setIsLoadingModels] = useState<string | null>(null)
  const [isTesting, setIsTesting] = useState<string | null>(null)


  const handleAddProvider = async () => {
    const validation = validateProviderConfig(newProvider.baseUrl, newProvider.apiKey)

    if (!validation.isValid) {
      toast({
        title: "Invalid Configuration",
        description: validation.errors.join(", "),
        variant: "destructive",
      })
      return
    }

    if (!newProvider.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Provider name is required",
        variant: "destructive",
      })
      return
    }

    // Use normalized URL for Google AI
    const finalBaseUrl = validation.normalizedUrl || newProvider.baseUrl

    setIsLoadingModels("new")

    try {
      const models = await fetchAvailableModels(finalBaseUrl, newProvider.apiKey)

      if (models.length === 0) {
        toast({
          title: "No Models Found",
          description: "Could not fetch models from this provider. Please check your configuration.",
          variant: "destructive",
        })
        setIsLoadingModels(null)
        return
      }

      const provider = addProvider({
        ...newProvider,
        baseUrl: finalBaseUrl,
        models,
        selectedModel: models[0],
      })

      toast({
        title: "Provider Added",
        description: `Successfully added ${provider.name} with ${models.length} models${finalBaseUrl !== newProvider.baseUrl ? ' (URL auto-corrected)' : ''}`,
      })

      setNewProvider({ name: "", baseUrl: "", apiKey: "" })
      setIsAddingProvider(false)
    } catch (error) {
      toast({
        title: "Failed to Add Provider",
        description: "Could not connect to the provider or fetch models",
        variant: "destructive",
      })
    } finally {
      setIsLoadingModels(null)
    }
  }

  const handleRefreshModels = async (provider: AIProvider) => {
    setIsLoadingModels(provider.id)

    try {
      const models = await fetchAvailableModels(provider.baseUrl, provider.apiKey)

      if (models.length > 0) {
        updateProvider(provider.id, {
          models,
          selectedModel: models.includes(provider.selectedModel || "") ? provider.selectedModel : models[0],
        })

        toast({
          title: "Models Updated",
          description: `Found ${models.length} models for ${provider.name}`,
        })
      } else {
        toast({
          title: "No Models Found",
          description: "Could not fetch models. Please check your configuration.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh models",
        variant: "destructive",
      })
    } finally {
      setIsLoadingModels(null)
    }
  }

  const handleTestConnection = async (provider: AIProvider) => {
    setIsTesting(provider.id)

    try {
      const result = await testProviderConnection(provider.baseUrl, provider.apiKey)

      toast({
        title: result.success ? "Connection Successful" : "Connection Failed",
        description: result.error || `Successfully connected to ${provider.name}`,
        variant: result.success ? "default" : "destructive",
      })
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: "Could not test connection",
        variant: "destructive",
      })
    } finally {
      setIsTesting(null)
    }
  }



  return (
    <div className="space-y-4">

      {/* Current Providers */}
      {settings.providers.map((provider) => (
        <Card key={provider.id} className={provider.id === settings.selectedProvider ? "ring-2 ring-primary" : ""}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{provider.name}</CardTitle>
                {provider.id === settings.selectedProvider && (
                  <Badge variant="default" className="text-xs">
                    Active
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleTestConnection(provider)}
                  disabled={isTesting === provider.id}
                >
                  {isTesting === provider.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <CheckCircle className="h-3 w-3" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRefreshModels(provider)}
                  disabled={isLoadingModels === provider.id}
                >
                  {isLoadingModels === provider.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3 w-3" />
                  )}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => removeProvider(provider.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
            <CardDescription className="text-xs">{provider.baseUrl}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs">Selected Model</Label>
              <Select
                value={provider.selectedModel || ""}
                onValueChange={(value) => updateProvider(provider.id, { selectedModel: value })}
              >
                <SelectTrigger className="h-8">
                  <SelectValue placeholder="Choose a model" />
                </SelectTrigger>
                <SelectContent>
                  {provider.models.map((model) => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button
                variant={provider.id === settings.selectedProvider ? "secondary" : "outline"}
                size="sm"
                className="flex-1"
                onClick={() => setSelectedProvider(provider.id)}
              >
                {provider.id === settings.selectedProvider ? "Active" : "Use This Provider"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Add New Provider */}
      {isAddingProvider ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add New Provider</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="provider-name">Provider Name</Label>
              <Input
                id="provider-name"
                value={newProvider.name}
                onChange={(e) => setNewProvider((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., OpenAI, Anthropic, Local LLM"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="base-url">Base URL</Label>
              <Input
                id="base-url"
                value={newProvider.baseUrl}
                onChange={(e) => setNewProvider((prev) => ({ ...prev, baseUrl: e.target.value }))}
                placeholder="https://api.openai.com/v1 or https://generativelanguage.googleapis.com/v1beta/openai/"
              />
              <p className="text-xs text-muted-foreground">
                For Google AI: use https://generativelanguage.googleapis.com/v1beta/openai/
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="api-key">API Key</Label>
              <Input
                id="api-key"
                type="password"
                value={newProvider.apiKey}
                onChange={(e) => setNewProvider((prev) => ({ ...prev, apiKey: e.target.value }))}
                placeholder="sk-..."
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddProvider} disabled={isLoadingModels === "new"} className="flex-1">
                {isLoadingModels === "new" ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Loading Models...
                  </>
                ) : (
                  "Add Provider"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddingProvider(false)
                  setNewProvider({ name: "", baseUrl: "", apiKey: "" })
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button variant="outline" onClick={() => setIsAddingProvider(true)} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add New Provider
        </Button>
      )}
    </div>
  )
}
