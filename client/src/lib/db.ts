export type Comment = {
  id: string
  post_id: string
  author: string
  body: string
  created_at: string
}

type State = {
  byId: Record<string, Comment>
  order: string[]
}

const initial: State = { byId: {}, order: [] }

import { useMemo, useSyncExternalStore } from 'react'

// Minimal store implementation to avoid package API mismatches
type Listener = () => void
const listeners = new Set<Listener>()
let currentState: State = initial
const stateStore = {
  getState: () => currentState,
  setState: (updater: (s: State) => State) => {
    const next = updater(currentState)
    if (next !== currentState) {
      currentState = next
      // Notify subscribers
      listeners.forEach((l) => l())
    }
  },
  subscribe: (listener: Listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }
}

export const commentStore = {
  add: (row: Comment) => stateStore.setState((s) => {
    if (s.byId[row.id]) return s
    return { byId: { ...s.byId, [row.id]: row }, order: [row.id, ...s.order] }
  }),
  upsert: (row: Comment) => stateStore.setState((s) => {
    const exists = !!s.byId[row.id]
    const byId = { ...s.byId, [row.id]: row }
    const order = exists ? s.order : [row.id, ...s.order]
    return { byId, order }
  }),
  remove: (id: string) => stateStore.setState((s) => {
    if (!s.byId[id]) return s
    const { [id]: _, ...byId } = s.byId
    const order = s.order.filter((x) => x !== id)
    return { byId, order }
  }),
  all: (s: State) => s.order.map((id) => s.byId[id]),
  useState: <T>(selector: (s: State) => T): T => {
    const snapshot = useSyncExternalStore(stateStore.subscribe, stateStore.getState, stateStore.getState)
    // Derive selected value only when the state reference changes
    return useMemo(() => selector(snapshot), [snapshot, selector])
  },
}
