// The slim column on the left: everything the site does, in three buttons.
import { useEffect, useState } from 'react'
import { Logo, ReviewIcon, StarLineIcon, TopicsIcon } from '../../ui/icons'
import { Link } from '../../ui/Link'
import type { Found } from './library'
import { pathOf, subjectOf } from './route'
import { openStar } from './StarCard'

const KEY = 'open-bio-recent'
const load = (): string[] => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}
const titled = (path: string) => {
  const s = subjectOf(path)
  return s.type === 'view' ? pathOf.view(s.view) : path
}
const isFound = (path: string) => ['view', 'place'].includes(subjectOf(path).type)

/** The last few places and ideas opened. One already in the list keeps its spot, so nothing
 *  moves under the pointer. */
export function useRecent(path: string): Found[] {
  const [list, setList] = useState(load)
  useEffect(() => {
    if (isFound(path)) setList((old) => (old.includes(path) ? old : [path, ...old].slice(0, 6)))
  }, [path])
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(list)), [list])
  // an idea has two addresses, its id and its title, and belongs here once
  return [...new Set(list.filter(isFound).map(titled))].map((p) => subjectOf(p) as Found)
}

export function Rail({
  path,
  reviewing,
  onReview,
}: {
  path: string
  reviewing: boolean
  onReview(on: boolean): void
}) {
  return (
    <nav className="rail" aria-label="Main">
      <Link href="/" className="home" aria-label="Open Bio, front page" title="Open Bio">
        <Logo />
      </Link>
      <Link
        href={pathOf.home}
        onClick={() => onReview(false)}
        aria-current={(!reviewing && subjectOf(path).type === 'home') || undefined}
      >
        <i>
          <TopicsIcon />
        </i>
        Explore
      </Link>
      <button className="check" onClick={() => onReview(!reviewing)} aria-pressed={reviewing}>
        <i>
          <ReviewIcon />
        </i>
        Review
      </button>
      <button className="last" onClick={openStar} aria-haspopup="dialog" title="Star Open Bio on GitHub">
        <i>
          <StarLineIcon />
        </i>
        Star
      </button>
    </nav>
  )
}
