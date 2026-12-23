import { useEffect, useRef } from 'react'
import { chapters } from '../content/catalog'
import { Link } from './Link'
import { SizeBar } from './SizeBar'

/** The course: chapters and lessons, each with the range of sizes it covers. */
export function Sidebar({ current, open, onClose }: { current?: string; open: boolean; onClose(): void }) {
  const here = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    here.current?.scrollIntoView({ block: 'nearest' })
  }, [current, open])
  return (
    <>
      <div className={`scrim${open ? ' on' : ''}`} onClick={onClose} />
      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Lessons">
        {chapters.map((c) => (
          <section key={c.id}>
            <h2>{c.title}</h2>
            {c.lessons.map((l) => (
              <Link
                key={l.slug}
                href={`/scene/${l.slug}`}
                ref={l.slug === current ? here : undefined}
                className={l.ready ? 'ready' : 'waiting'}
                aria-current={l.slug === current ? 'page' : undefined}
                onClick={onClose}
              >
                {l.title}
                {l.ready && l.status.badge !== 'draft' && (
                  <small>
                    {l.status.checked} of {l.status.total} checked
                  </small>
                )}
                {l.ready && l.status.badge === 'draft' && <small>Community draft</small>}
                {!l.ready && <small>Prompt ready to claim</small>}
                <SizeBar range={l.range} />
              </Link>
            ))}
          </section>
        ))}
      </aside>
    </>
  )
}
