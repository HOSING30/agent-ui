import { resolveApiUrl } from '../lib/request/config'
import { consumeSseStream } from '../lib/request/sse'

export interface ChatStreamRequest {
  session_id: string
  question: string
}

export interface ChatStreamHandlers {
  onChunk: (chunk: string) => void
}

const CHAT_STREAM_PATH = '/api/v1/chat/stream'

export async function streamChat(
  payload: ChatStreamRequest,
  handlers: ChatStreamHandlers,
) {
  const response = await fetch(resolveApiUrl(CHAT_STREAM_PATH), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`请求失败：${response.status}`)
  }

  await consumeSseStream(response, handlers)
}
