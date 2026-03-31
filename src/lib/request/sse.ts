export interface SseChunkHandlers {
  onChunk: (chunk: string) => void | Promise<void>
}

interface PendingEventState {
  event: string
  dataLines: string[]
}

function createPendingEventState(): PendingEventState {
  return {
    event: 'message',
    dataLines: [],
  }
}

function extractTextFromPayload(payload: unknown): string {
  if (typeof payload === 'string') {
    return payload
  }

  if (!payload || typeof payload !== 'object') {
    return ''
  }

  const record = payload as Record<string, unknown>

  if (typeof record.content === 'string') return record.content
  if (typeof record.delta === 'string') return record.delta
  if (typeof record.answer === 'string') return record.answer
  if (typeof record.text === 'string') return record.text
  if (typeof record.token === 'string') return record.token

  if (record.data && typeof record.data === 'object') {
    return extractTextFromPayload(record.data)
  }

  if (Array.isArray(record.choices) && record.choices.length > 0) {
    return extractTextFromPayload(record.choices[0])
  }

  if (record.delta && typeof record.delta === 'object') {
    return extractTextFromPayload(record.delta)
  }

  return ''
}

async function emitChunk(chunk: string, handlers: SseChunkHandlers) {
  if (!chunk) {
    return
  }

  await handlers.onChunk(chunk)
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve())
  })
}

async function flushPendingEvent(pending: PendingEventState, handlers: SseChunkHandlers) {
  if (!pending.dataLines.length) {
    pending.event = 'message'
    return
  }

  const rawData = pending.dataLines.join('\n').trim()
  pending.dataLines = []

  if (!rawData || rawData === '[DONE]' || pending.event === 'done') {
    pending.event = 'message'
    return
  }

  let textChunk = ''

  try {
    textChunk = extractTextFromPayload(JSON.parse(rawData))
  } catch {
    textChunk = rawData
  }

  pending.event = 'message'
  await emitChunk(textChunk, handlers)
}

export async function consumeSseStream(response: Response, handlers: SseChunkHandlers) {
  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error('响应体为空，无法开始流式读取')
  }

  const decoder = new TextDecoder('utf-8')
  let buffer = ''
  const pending = createPendingEventState()

  while (true) {
    const { value, done } = await reader.read()
    buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done })

    const lines = buffer.split(/\r?\n/)
    buffer = lines.pop() ?? ''

    for (const rawLine of lines) {
      const line = rawLine.replace(/\r$/, '')

      // 标准 SSE：空行表示一个事件结束。
      if (line === '') {
        await flushPendingEvent(pending, handlers)
        continue
      }

      if (line.startsWith('event:')) {
        pending.event = line.slice(6).trim() || 'message'
        continue
      }

      if (line.startsWith('data:')) {
        const dataLine = line.slice(5).trimStart()
        pending.dataLines.push(dataLine)

        // 兼容非标准后端：如果它是“每行一个 JSON / 文本块”直接 flush，
        // 不强依赖空行分隔，这样不会等到流结束才一次性输出。
        if (pending.dataLines.length === 1) {
          const singleLine = pending.dataLines[0]
          const looksStandalonePayload =
            singleLine === '[DONE]' ||
            singleLine.startsWith('{') ||
            singleLine.startsWith('[') ||
            (!singleLine.includes('data:') && pending.event === 'message')

          if (looksStandalonePayload) {
            await flushPendingEvent(pending, handlers)
          }
        }

        continue
      }

      // 再兼容一层：有些服务虽然标了 text/event-stream，
      // 实际上直接按行输出 JSON 或纯文本。
      pending.dataLines.push(line)
      await flushPendingEvent(pending, handlers)
    }

    if (done) {
      if (buffer.trim()) {
        pending.dataLines.push(buffer.trim())
      }

      await flushPendingEvent(pending, handlers)
      break
    }
  }
}
