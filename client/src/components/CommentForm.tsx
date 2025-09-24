import { useState } from 'react'
import { commentStore, type Comment } from '../lib/db'

export function CommentForm({ apiUrl }: { apiUrl: string }) {
  const [postId, setPostId] = useState('')
  const [author, setAuthor] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!postId || !author || !body) return
    setBusy(true)
    try {
      const res = await fetch(`${apiUrl.replace(/\/$/, '')}/api/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: crypto.randomUUID(),
          post_id: postId,
          author,
          body
        })
      })
      if (!res.ok) throw new Error(await res.text())
      const saved: Comment = await res.json()
      // Optimistically reflect the saved comment even if Electric is offline
      commentStore.upsert(saved)
      setBody('')
    } catch (e) {
      console.error(e)
      alert('Failed to post comment')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 8, margin: '1rem 0' }}>
      <input placeholder="post_id" value={postId} onChange={(e) => setPostId(e.target.value)} />
      <input placeholder="author" value={author} onChange={(e) => setAuthor(e.target.value)} />
      <textarea placeholder="body" value={body} onChange={(e) => setBody(e.target.value)} />
      <button disabled={busy || !postId || !author || !body}>
        {busy ? 'Posting…' : 'Post Comment'}
      </button>
    </form>
  )
}
