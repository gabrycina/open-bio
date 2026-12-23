// Asks for a star on GitHub, once, and only after a visitor has got something out of the map.
import { useEffect, useState } from 'react'
import { CloseIcon, StarIcon } from '../../ui/icons'
import { REPO } from './library'

const KEY = 'open-bio-star',
  /** how many different places and ideas somebody opened before we ask */
  ENOUGH = 4,
  QUIET = 4000
/** Asked, or already on the way to GitHub: never ask again. */
export const starAsked = () => localStorage.setItem(KEY, 'asked')

export function StarCard({ seen, busy }: { seen: number; busy: boolean }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (shown || busy || seen < ENOUGH || localStorage.getItem(KEY)) return
    const later = setTimeout(() => setShown(true), QUIET)
    return () => clearTimeout(later)
  }, [shown, seen, busy])
  if (!shown) return null
  const done = () => {
    starAsked()
    setShown(false)
  }
  return (
    <aside className="star" aria-label="Support Open Bio">
      <button className="shut" onClick={done} aria-label="Close">
        <CloseIcon />
      </button>
      <b>Enjoying the map?</b>
      <p>Open Bio is free and open source. A star on GitHub helps more people find it.</p>
      <a className="button primary" href={REPO} target="_blank" rel="noreferrer" onClick={done}>
        <StarIcon /> Star on GitHub
      </a>
      <button className="later" onClick={done}>
        Not now
      </button>
    </aside>
  )
}
