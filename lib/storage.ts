export interface AIProvider {
  id: string
  name: string
  baseUrl: string
  apiKey: string
  models: string[]
  selectedModel?: string
}

export interface SystemPrompt {
  id: string
  name: string
  content: string
  isDefault: boolean
}

export interface AppSettings {
  providers: AIProvider[]
  systemPrompts: SystemPrompt[]
  selectedProvider?: string
  selectedPrompt?: string
  theme: "light" | "dark" | "system"
}

const STORAGE_KEYS = {
  SETTINGS: "ai-coding-agent-settings",
  CONVERSATIONS: "ai-coding-agent-conversations",
} as const

const defaultSystemPrompts: SystemPrompt[] = [
  {
    id: "planning",
    name: "Planning Agent",
    content:
      "You are an expert software architect and project planner. Help break down complex projects into manageable tasks, provide clear implementation strategies, and suggest best practices for project organization. Focus on creating actionable roadmaps and identifying potential challenges early.",
    isDefault: true,
  },
  {
    id: "orchestration",
    name: "Orchestration Agent",
    content:
      "You are a system orchestration expert. Help coordinate different components and services to work together effectively. Focus on microservices architecture, API design, data flow, and system integration patterns. Provide guidance on scalability and maintainability.",
    isDefault: true,
  },
  {
    id: "fullstack",
    name: "Full-Stack Agent",
    content:
      "You are a full-stack development expert. Provide comprehensive solutions covering frontend, backend, database, and deployment considerations. Help with technology stack decisions, code architecture, performance optimization, and end-to-end implementation strategies.",
    isDefault: true,
  },
]

const defaultSettings: AppSettings = {
  providers: [],
  systemPrompts: defaultSystemPrompts,
  theme: "system",
}

export class StorageManager {
  static getSettings(): AppSettings {
    if (typeof window === "undefined") return defaultSettings

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS)
      if (!stored) return defaultSettings

      const parsed = JSON.parse(stored) as AppSettings
      // Ensure default prompts are always available
      const mergedPrompts = [...defaultSystemPrompts, ...parsed.systemPrompts.filter((p) => !p.isDefault)]

      return {
        ...defaultSettings,
        ...parsed,
        systemPrompts: mergedPrompts,
      }
    } catch (error) {
      console.error("Failed to load settings:", error)
      return defaultSettings
    }
  }

  static saveSettings(settings: AppSettings): void {
    if (typeof window === "undefined") return

    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
    } catch (error) {
      console.error("Failed to save settings:", error)
    }
  }

  static addProvider(provider: Omit<AIProvider, "id">): AIProvider {
    const settings = this.getSettings()
    const newProvider: AIProvider = {
      ...provider,
      id: Date.now().toString(),
    }

    settings.providers.push(newProvider)
    this.saveSettings(settings)
    return newProvider
  }

  static updateProvider(id: string, updates: Partial<AIProvider>): void {
    const settings = this.getSettings()
    const index = settings.providers.findIndex((p) => p.id === id)

    if (index !== -1) {
      settings.providers[index] = { ...settings.providers[index], ...updates }
      this.saveSettings(settings)
    }
  }

  static removeProvider(id: string): void {
    const settings = this.getSettings()
    settings.providers = settings.providers.filter((p) => p.id !== id)

    if (settings.selectedProvider === id) {
      settings.selectedProvider = undefined
    }

    this.saveSettings(settings)
  }

  static addSystemPrompt(prompt: Omit<SystemPrompt, "id" | "isDefault">): SystemPrompt {
    const settings = this.getSettings()
    const newPrompt: SystemPrompt = {
      ...prompt,
      id: Date.now().toString(),
      isDefault: false,
    }

    settings.systemPrompts.push(newPrompt)
    this.saveSettings(settings)
    return newPrompt
  }

  static updateSystemPrompt(id: string, updates: Partial<SystemPrompt>): void {
    const settings = this.getSettings()
    const index = settings.systemPrompts.findIndex((p) => p.id === id)

    if (index !== -1 && !settings.systemPrompts[index].isDefault) {
      settings.systemPrompts[index] = { ...settings.systemPrompts[index], ...updates }
      this.saveSettings(settings)
    }
  }

  static removeSystemPrompt(id: string): void {
    const settings = this.getSettings()
    const prompt = settings.systemPrompts.find((p) => p.id === id)

    if (prompt && !prompt.isDefault) {
      settings.systemPrompts = settings.systemPrompts.filter((p) => p.id !== id)

      if (settings.selectedPrompt === id) {
        settings.selectedPrompt = undefined
      }

      this.saveSettings(settings)
    }
  }

  static setSelectedProvider(providerId: string): void {
    const settings = this.getSettings()
    settings.selectedProvider = providerId
    this.saveSettings(settings)
  }

  static setSelectedPrompt(promptId: string): void {
    const settings = this.getSettings()
    settings.selectedPrompt = promptId
    this.saveSettings(settings)
  }
}
