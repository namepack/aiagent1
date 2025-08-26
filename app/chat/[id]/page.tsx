import { AICodingAgent } from "@/components/ai-coding-agent"

interface ChatPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { id } = await params
  return <AICodingAgent conversationId={id} />
}