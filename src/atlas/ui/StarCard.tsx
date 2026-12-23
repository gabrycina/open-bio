// Asks for a star on GitHub, the way a phone asks to rate an app: once, and only after a visitor
// has got something out of the map. The Star button of the page opens the same card at any time.
import { useEffect, useRef, useState } from 'react'
import { Logo, StarIcon } from '../../ui/icons'
import { REPO } from './library'

const KEY = 'open-bio-star',
  OPEN = 'open-bio-star',
  /** how many different places and ideas somebody opened before we ask */
  ENOUGH = 4,
  QUIET = 4000
export const openStar = () => void dispatchEvent(new Event(OPEN))

export function StarCard({ seen, busy }: { seen: number; busy: boolean }) {
  const box = useRef<HTMLDialogElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    [went, setWent] = useState(false),
    close = () => box.current?.close()
  useEffect(() => {
    const show = () => {
      localStorage.setItem(KEY, 'asked')
      setWent(false)
      box.current?.showModal()
      // not on a button: a key pressed for the map must not answer for the visitor
      title.current?.focus()
    }
    addEventListener(OPEN, show)
    return () => removeEventListener(OPEN, show)
  }, [])
  useEffect(() => {
    if (busy || seen < ENOUGH || localStorage.getItem(KEY)) return
    const later = setTimeout(openStar, QUIET)
    return () => clearTimeout(later)
  }, [seen, busy])
  useEffect(() => {
    if (went) title.current?.focus()
  }, [went])
  return (
    <dialog
      className="star"
      ref={box}
      aria-labelledby="star-title"
      aria-describedby="star-text"
      onClick={(e) => e.target === e.currentTarget && close()}
      // the keys of the map rest while this is open
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div>
        <i className="mark">{went ? <StarIcon /> : <Logo />}</i>
        <h2 id="star-title" ref={title} tabIndex={-1}>
          {went ? 'Thank you' : 'Enjoying Open Bio?'}
        </h2>
        <p id="star-text">
          {went
            ? 'GitHub opened in a new tab. Press Star near the top of that page to finish.'
            : 'A star on GitHub helps other people find this free map.'}
        </p>
        {went ? (
          <button className="button primary" onClick={close}>
            Done
          </button>
        ) : (
          <>
            <a
              className="button primary"
              href={REPO}
              target="_blank"
              rel="noreferrer"
              onClick={() => setWent(true)}
            >
              <StarIcon /> Star on GitHub
            </a>
            <button className="later" onClick={close}>
              Not now
            </button>
          </>
        )}
      </div>
    </dialog>
  )
}
