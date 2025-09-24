import type { Comment } from './db'

export type ShapeHandlers = {
  onInsert(row: Comment): void
  onUpdate(row: Comment): void
  onDelete(id: string): void
  onOpen?(): void
  onClose?(): void
  onError?(error: unknown): void
}

export function startCommentsShape(args: {
  electricBaseUrl: string
  postId?: string
} & ShapeHandlers) {
  const { electricBaseUrl, postId, onInsert, onUpdate, onDelete } = args
  let aborted = false
  let controller: AbortController | null = null
  // Shape API (polling): start from offset = -1 (initial sync)
  let offset: string = '-1'
  let handle: string | undefined
  let cursor: string | undefined
  let live = false // start non-live, switch to live after first up-to-date
  let attempt = 0
  let loggedThisDisconnect = false

  const poll = async () => {
    controller = new AbortController()
    const params = new URLSearchParams()
    // Required params
    params.set('table', 'comments')
    params.set('offset', offset)
    if (live) params.set('live', 'true')
    if (cursor) params.set('cursor', cursor)
    // Handle is required when offset != -1
    if (offset !== '-1' && handle) params.set('handle', handle)
    // Optional filter
    if (postId) {
      params.set('where', 'post_id = $1')
      params.set('params[1]', postId)
    }

    const url = `${electricBaseUrl.replace(/\/$/, '')}/v1/shape?${params.toString()}`
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal
      })
      if (!res.ok) {
        try {
          const text = await res.text()
          console.error(`Shape request failed ${res.status}:`, text || '<no body>')
        } catch {}
        throw new Error(`Shape poll error: ${res.status}`)
      }

      args.onOpen?.()
      attempt = 0
      loggedThisDisconnect = false

      const messages: any[] = await res.json()
      let sawUpToDate = false

      for (const msg of messages) {
        const headers = msg?.headers || {}
        if (headers?.control === 'up-to-date') {
          sawUpToDate = true
          continue
        }
        const op: string | undefined = headers?.operation
        const value = msg?.value || {}
        const key = String(msg?.key ?? value?.id ?? '')
        if (!op) continue
        if (op === 'insert') onInsert(mapRow(value))
        else if (op === 'update') onUpdate(mapRow({ ...value }))
        else if (op === 'delete' && key) onDelete(key)
      }

      // Headers for next request
      handle = res.headers.get('electric-handle') || handle
      cursor = res.headers.get('electric-cursor') || cursor
      const nextOffset = res.headers.get('electric-offset')
      if (nextOffset) offset = nextOffset

      // Switch to live after first non-live up-to-date
      if (sawUpToDate) live = true
    } catch (e) {
      args.onError?.(e)
      if (!aborted && !loggedThisDisconnect) {
        console.warn('Shape polling failed; will retry with backoff')
        loggedThisDisconnect = true
      }
      // Exponential backoff with cap and jitter
      attempt += 1
      const base = Math.min(30000, 1000 * Math.pow(2, Math.max(0, attempt - 1)))
      const jitter = Math.floor(Math.random() * 250)
      const delay = base + jitter
      await new Promise((r) => setTimeout(r, delay))
    } finally {
      args.onClose?.()
      if (!aborted) {
        // Immediately repoll in live mode; otherwise a small delay is fine
        const delay = live ? 0 : 100
        setTimeout(poll, delay)
      }
    }
  }

  poll()

  return () => {
    aborted = true
    controller?.abort()
  }
}

function mapRow(row: any): Comment {
  return {
    id: String(row.id),
    post_id: String(row.post_id),
    author: String(row.author ?? row.user ?? ''),
    body: String(row.body ?? row.text ?? ''),
    created_at: new Date(row.created_at ?? row.inserted_at ?? Date.now()).toISOString()
  }
}
