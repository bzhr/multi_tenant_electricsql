import { useEffect, useMemo, useState } from 'react'
import { commentStore, type Comment } from './lib/db'
import { startCommentsShape } from './lib/shapeClient'
import { CommentForm } from './components/CommentForm'
import { CommentList } from './components/CommentList'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
// Prefer explicit VITE_ELECTRIC_URL, otherwise use the API host which now proxies /v1/shape
const ELECTRIC_URL = import.meta.env.VITE_ELECTRIC_URL || API_URL

export function App() {
  const [postIdFilter, setPostIdFilter] = useState<string>('')
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const stop = startCommentsShape({
      electricBaseUrl: ELECTRIC_URL,
      postId: postIdFilter || undefined,
      onInsert: (row) => {
        commentStore.add(row)
      },
      onUpdate: (row) => {
        commentStore.upsert(row)
      },
      onDelete: (id) => {
        commentStore.remove(id)
      },
      onOpen: () => setConnected(true),
      onClose: () => setConnected(false),
    })
    return () => stop()
  }, [ELECTRIC_URL, postIdFilter])

  const comments = commentStore.useState((s) => commentStore.all(s))

  return (
    <div style={{ maxWidth: 720, margin: '2rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Comments</h1>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: connected ? 'limegreen' : 'tomato', display: 'inline-block' }} />
        <span>{connected ? 'live' : 'offline'}</span>
      </div>

      <div style={{ margin: '1rem 0' }}>
        <label>
          Filter by post_id:{' '}
          <input value={postIdFilter} onChange={(e) => setPostIdFilter(e.target.value)} placeholder="e.g. post-123" />
        </label>
      </div>

      <CommentForm apiUrl={API_URL} />
      <hr />
      <CommentList comments={comments as Comment[]} />
    </div>
  )
}
