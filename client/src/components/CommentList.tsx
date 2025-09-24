import type { Comment } from '../lib/db'

export function CommentList({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) return <p>No comments yet.</p>
  return (
    <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
      {comments.map((c) => (
        <li key={c.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
          <div style={{ fontSize: 12, color: '#666' }}>
            <b>{c.author}</b> on <code>{c.post_id}</code> — {new Date(c.created_at).toLocaleString()}
          </div>
          <div>{c.body}</div>
        </li>
      ))}
    </ul>
  )
}

