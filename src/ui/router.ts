// A router small enough to read.
import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((f) => f())
addEventListener('popstate', notify)

export function go(path: string) {
  if (path === location.pathname + location.search) return
  history.pushState(null, '', path)
  notify()
}
export const usePath = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => location.pathname,
  )
