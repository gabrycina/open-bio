// A router small enough to read.
import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((f) => f())
addEventListener('popstate', notify)

/** `quiet` keeps the step out of the browser's history. */
export function go(path: string, quiet = false) {
  if (path === location.pathname + location.search) return
  history[quiet ? 'replaceState' : 'pushState'](null, '', path)
  notify()
}
export const useAddress = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => location.pathname + location.search,
  )
