import type { ComponentProps } from 'react'
import { go } from './router'

/** A normal link that swaps the page in place. Modified clicks still open a new tab. */
export function Link({ href, onClick, ...rest }: ComponentProps<'a'> & { href: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        go(href)
      }}
      {...rest}
    />
  )
}
