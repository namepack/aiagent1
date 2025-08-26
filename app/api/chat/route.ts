import { streamText, convertToModelMessages, UIMessage } from "ai"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"

export async function POST(req: Request) {
  try {
    const { messages, provider, model, systemPrompt }: { 
      messages: UIMessage[], 
      provider: any, 
      model: string, 
      systemPrompt?: string 
    } = await req.json()

    console.log('Debug - API Route received:', {
      provider: provider,
      model: model,
      systemPrompt: systemPrompt ? 'Present' : 'Not provided'
    })

    if (!provider || !provider.baseUrl || !provider.apiKey) {
      return new Response("Provider configuration is missing", { status: 400 })
    }

    if (!model) {
      return new Response("Model is required", { status: 400 })
    }

    // Create OpenAI-compatible client with custom base URL
    const openai = createOpenAICompatible({
      name: provider.name || 'custom-provider',
      baseURL: provider.baseUrl,
      apiKey: provider.apiKey,
    })

    // Convert UIMessages to ModelMessages for the AI model
    const modelMessages = convertToModelMessages(messages)

    const result = await streamText({
      model: openai(model),
      system: systemPrompt,
      messages: modelMessages,
      temperature: 0.7,
      maxOutputTokens: 4000,
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
    })
  } catch (error) {
    console.error("Chat API error:", error)
    return new Response("Internal server error", { status: 500 })
  }
}
