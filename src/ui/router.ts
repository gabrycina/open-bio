// A router small enough to read. Pages swap inside a view transition when the browser
// has them, so moving between lessons feels like one continuous surface.
import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((f) => f())
addEventListener('popstate', notify)

export function go(path: string) {
  if (path === location.pathname + location.search) return
  const change = () => {
    history.pushState(null, '', path)
    flushSync(notify)
    scrollTo(0, 0)
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !calm) document.startViewTransition(change)
  else change()
}
export const usePath = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    () => location.pathname,
  )
