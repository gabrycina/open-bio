// The slim column on the left: the ways in, and the places visited lately.
import { useEffect, useState } from 'react'
import { Logo, ReviewIcon, StarLineIcon, TopicsIcon } from '../../ui/icons'
import { Link } from '../../ui/Link'
import { REPO, thumbOf, type Found } from './library'
import { pathOf, subjectOf } from './route'
import { starAsked } from './StarCard'

const KEY = 'open-bio-recent'
const load = (): string[] => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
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
  return list.filter(isFound).map((p) => subjectOf(p) as Found)
}

export function Rail({
  path,
  recent,
  reviewing,
  onReview,
  warm,
}: {
  path: string
  recent: Found[]
  reviewing: boolean
  onReview(): void
  warm(place: string): void
}) {
  return (
    <nav className="rail" aria-label="Main">
      <Link href="/" className="home" aria-label="Open Bio, the whole cell" title="Open Bio">
        <Logo />
      </Link>
      <Link href="/topics" aria-current={/^\/topic/.test(path) || undefined}>
        <i>
          <TopicsIcon />
        </i>
        Topics
      </Link>
      <button className="check" onClick={onReview} aria-pressed={reviewing}>
        <i>
          <ReviewIcon />
        </i>
        Review
      </button>
      {!!recent.length && (
        <ul aria-label="Recent">
          {recent.map((f) => {
            const [id, name, place, href] =
              f.type === 'view'
                ? [f.view.id, f.view.title, f.view.place, pathOf.view(f.view)]
                : f.type === 'place'
                  ? [f.place.id, f.place.name, f.place.id, pathOf.place(f.place.id)]
                  : ['', '', '', '/']
            return (
              <li key={href}>
                <Link
                  href={href}
                  title={name}
                  aria-current={href === path || undefined}
                  onPointerEnter={() => warm(place)}
                >
                  <i>
                    <img src={thumbOf(id)} alt="" />
                  </i>
                  <span>{name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
      <a
        className="last"
        href={REPO}
        target="_blank"
        rel="noreferrer"
        title="Star Open Bio on GitHub"
        onClick={starAsked}
      >
        <i>
          <StarLineIcon />
        </i>
        Star
      </a>
    </nav>
  )
}
