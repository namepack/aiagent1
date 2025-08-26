export async function fetchAvailableModels(baseUrl: string, apiKey: string): Promise<string[]> {
  try {
    // Normalize the base URL
    const normalizedUrl = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl
    const modelsUrl = `${normalizedUrl}/models`

    const response = await fetch(modelsUrl, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`)
    }

    const data = await response.json()

    // Handle different API response formats
    if (data.data && Array.isArray(data.data)) {
      // OpenAI format
      return data.data.map((model: any) => model.id).sort()
    } else if (Array.isArray(data)) {
      // Simple array format
      return data.sort()
    } else if (data.models && Array.isArray(data.models)) {
      // Alternative format
      return data.models.sort()
    }

    return []
  } catch (error) {
    console.error("Error fetching models:", error)
    return []
  }
}

export function normalizeGoogleAIUrl(baseUrl: string): string {
  // Fix common Google AI URL mistakes
  if (baseUrl.includes('generativelanguage.googleapis.com')) {
    // Remove common incorrect endings
    const cleanUrl = baseUrl
      .replace(/\/responses\/?$/, '')
      .replace(/\/chat\/completions\/?$/, '')
      .replace(/\/$/, '')
    
    // Ensure correct path
    if (!cleanUrl.endsWith('/v1beta/openai')) {
      if (cleanUrl.includes('/v1beta')) {
        return cleanUrl.replace(/\/v1beta.*$/, '/v1beta/openai/')
      } else {
        return cleanUrl + '/v1beta/openai/'
      }
    }
    return cleanUrl + '/'
  }
  return baseUrl
}

export function validateProviderConfig(baseUrl: string, apiKey: string): { isValid: boolean; errors: string[]; normalizedUrl?: string } {
  const errors: string[] = []
  let normalizedUrl = baseUrl

  if (!baseUrl.trim()) {
    errors.push("Base URL is required")
  } else {
    try {
      normalizedUrl = normalizeGoogleAIUrl(baseUrl.trim())
      new URL(normalizedUrl)
      
      // Warn about common mistakes
      if (baseUrl.includes('generativelanguage.googleapis.com') && baseUrl.includes('/responses')) {
        errors.push("Google AI URL should not include '/responses' - this will be auto-corrected")
      }
    } catch {
      errors.push("Base URL must be a valid URL")
    }
  }

  if (!apiKey.trim()) {
    errors.push("API Key is required")
  } else if (apiKey.length < 10) {
    errors.push("API Key seems too short")
  }

  return {
    isValid: errors.length === 0,
    errors,
    normalizedUrl,
  }
}

export async function testProviderConnection(
  baseUrl: string,
  apiKey: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const models = await fetchAvailableModels(baseUrl, apiKey)
    return {
      success: models.length > 0,
      error: models.length === 0 ? "No models found or invalid credentials" : undefined,
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}
