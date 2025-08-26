export interface ContextFile {
  id: string
  name: string
  content: string
  type: "text" | "code" | "markdown" | "json" | "other"
  size: number
  uploadedAt: Date
}

export interface ConversationContext {
  files: ContextFile[]
  summary?: string
  tokenCount: number
  maxTokens: number
}

export class ContextManager {
  private static readonly MAX_CONTEXT_TOKENS = 8000 // Reserve tokens for context
  private static readonly SUMMARY_THRESHOLD = 6000 // When to start summarizing

  static async addFile(file: File): Promise<ContextFile> {
    const content = await this.readFileContent(file)
    const contextFile: ContextFile = {
      id: Date.now().toString(),
      name: file.name,
      content,
      type: this.detectFileType(file.name),
      size: file.size,
      uploadedAt: new Date(),
    }

    return contextFile
  }

  private static async readFileContent(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target?.result as string)
      reader.onerror = (e) => reject(e)
      reader.readAsText(file)
    })
  }

  private static detectFileType(filename: string): ContextFile["type"] {
    const ext = filename.split(".").pop()?.toLowerCase()

    switch (ext) {
      case "js":
      case "ts":
      case "jsx":
      case "tsx":
      case "py":
      case "java":
      case "cpp":
      case "c":
      case "cs":
      case "php":
      case "rb":
      case "go":
      case "rs":
      case "swift":
      case "kt":
        return "code"
      case "md":
      case "mdx":
        return "markdown"
      case "json":
      case "jsonl":
        return "json"
      case "txt":
      case "log":
        return "text"
      default:
        return "other"
    }
  }

  static estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token
    return Math.ceil(text.length / 4)
  }

  static buildContextPrompt(context: ConversationContext): string {
    if (context.files.length === 0 && !context.summary) {
      return ""
    }

    let prompt = "\n\n--- CONTEXT ---\n"

    if (context.summary) {
      prompt += `Previous conversation summary: ${context.summary}\n\n`
    }

    if (context.files.length > 0) {
      prompt += "Attached files:\n"
      context.files.forEach((file) => {
        prompt += `\n${file.name} (${file.type}):\n\`\`\`\n${file.content}\n\`\`\`\n`
      })
    }

    prompt += "--- END CONTEXT ---\n\n"
    return prompt
  }

  static async summarizeConversation(messages: any[]): Promise<string> {
    // This would typically call an AI service to summarize
    // For now, we'll create a simple summary
    const userMessages = messages.filter((m) => m.role === "user")
    const topics = userMessages.slice(0, 5).map((m) => m.content.slice(0, 100) + (m.content.length > 100 ? "..." : ""))

    return `Conversation covered: ${topics.join("; ")}`
  }

  static async optimizeContext(context: ConversationContext, messages: any[]): Promise<ConversationContext> {
    const totalTokens = context.tokenCount + this.estimateTokens(JSON.stringify(messages))

    if (totalTokens > this.SUMMARY_THRESHOLD && !context.summary) {
      // Create summary of older messages
      const summary = await this.summarizeConversation(messages.slice(0, -10))
      return {
        ...context,
        summary,
        tokenCount: this.estimateTokens(summary + JSON.stringify(context.files)),
      }
    }

    if (totalTokens > this.MAX_CONTEXT_TOKENS) {
      // Remove oldest files if needed
      const sortedFiles = [...context.files].sort((a, b) => a.uploadedAt.getTime() - b.uploadedAt.getTime())

      const optimizedFiles = [...sortedFiles]
      let currentTokens = totalTokens

      while (currentTokens > this.MAX_CONTEXT_TOKENS && optimizedFiles.length > 0) {
        const removedFile = optimizedFiles.shift()!
        currentTokens -= this.estimateTokens(removedFile.content)
      }

      return {
        ...context,
        files: optimizedFiles,
        tokenCount: this.estimateTokens((context.summary || "") + JSON.stringify(optimizedFiles)),
      }
    }

    return context
  }

  static validateFile(file: File): { valid: boolean; error?: string } {
    const maxSize = 1024 * 1024 // 1MB
    const allowedTypes = [
      "text/plain",
      "text/javascript",
      "text/typescript",
      "text/markdown",
      "application/json",
      "text/css",
      "text/html",
      "text/xml",
    ]

    if (file.size > maxSize) {
      return { valid: false, error: "File size must be less than 1MB" }
    }

    if (
      !allowedTypes.includes(file.type) &&
      !file.name.match(/\.(txt|js|ts|jsx|tsx|py|java|cpp|c|cs|php|rb|go|rs|swift|kt|md|json|css|html|xml|log)$/i)
    ) {
      return { valid: false, error: "File type not supported" }
    }

    return { valid: true }
  }
}
