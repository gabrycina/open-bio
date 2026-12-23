// The part that matters most: who makes this, and how to join.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { HUE } from '../atlas/palette'
import record from '../atlas/reviews.json'
import { REPO, reviewers } from '../atlas/ui/library'
import { NextIcon } from '../ui/icons'
import { Link } from '../ui/Link'

const API = REPO.replace('github.com', 'api.github.com/repos'),
  PLACES = 20
interface Person {
  login: string
  type?: string
}
/** Experts who checked something count as much as people who wrote code. */
const experts: Person[] = Object.values(reviewers).flatMap((r) => (r.github ? [{ login: r.github }] : []))
/** Who is known to be here even when GitHub does not answer. */
const known: Person[] = [...record.authors.map((a) => ({ login: a.github })), ...experts]
interface Issue {
  number: number
  title: string
  html_url: string
  comments: number
  assignees: unknown[]
  pull_request?: unknown
}
/** Who is here and what is open, asked from GitHub when this part of the page comes into view.
 *  Without an answer the page still says everything that matters. */
function useProject() {
  const box = useRef<HTMLElement>(null),
    [people, setPeople] = useState(known),
    [issues, setIssues] = useState<Issue[]>([])
  useEffect(() => {
    const ask = async <T,>(what: string) => {
      const r = await fetch(`${API}/${what}`)
      if (!r.ok) throw new Error(String(r.status))
      return (await r.json()) as T
    }
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        watch.disconnect()
        ask<Person[]>(`contributors?per_page=${PLACES}`)
          .then((l) =>
            setPeople([
              ...l.filter((p) => p.type === 'User'),
              ...experts.filter((e) => !l.some((p) => p.login === e.login)),
            ]),
          )
          .catch(() => {})
        ask<Issue[]>('issues?state=open&labels=good%20first%20issue&per_page=20')
          .then((l) => setIssues(l.filter((i) => !i.pull_request && !i.assignees.length).slice(0, 5)))
          .catch(() => {})
      },
      { rootMargin: '60% 0px' },
    )
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  return { box, people, issues }
}

/** A cell of its own color, with a nucleus. */
const COLORS: [string, string][] = [
  [HUE.peach, HUE.coral],
  [HUE.ice, HUE.blue],
  [HUE.mint, HUE.sea],
  [HUE.lilac, HUE.plum],
  [HUE.sand, HUE.honey],
  [HUE.rose, HUE.berry],
  [HUE.sky, HUE.navy],
]
const Empty = ({ k }: { k: number }) => (
  <svg
    viewBox="0 0 100 100"
    aria-hidden="true"
    style={
      {
        '--cell': COLORS[(k * 3) % 7][0],
        '--core': COLORS[(k * 3) % 7][1],
        '--from': `${(k * 73) % 360}deg`,
        '--time': `${26 + ((k * 7) % 5) * 5}s`,
      } as CSSProperties
    }
  >
    <path d="M48 5C74 3 95 21 95 48C95 76 77 95 50 95C24 95 5 78 5 52C5 26 22 7 48 5Z" />
    <circle cx="61" cy="40" r="15" />
  </svg>
)

export function People({ star }: { star: ReactNode }) {
  const { box, people, issues } = useProject(),
    free = PLACES - Math.min(PLACES, Math.max(1, people.length))
  return (
    <section className="people" id="join" ref={box}>
      <h2>There is room for you</h2>
      <p>
        Open Bio belongs to whoever builds it. Check a fact or finish an issue, and a cell is yours.
        {free ? ` ${free} of the first ${PLACES} are free.` : ''}
      </p>
      <ul className="cells">
        {Array.from({ length: PLACES }, (_, k) => {
          const p = people[k]
          return (
            <li key={k}>
              {p ? (
                <a href={`https://github.com/${p.login}`} title={p.login}>
                  <img src={`https://github.com/${p.login}.png?size=160`} alt={p.login} loading="lazy" />
                </a>
              ) : (
                <a href={`${REPO}/issues`} aria-hidden="true" tabIndex={-1}>
                  <Empty k={k} />
                  <b>You?</b>
                </a>
              )}
            </li>
          )
        })}
      </ul>
      <div className="ways">
        <div>
          <h3>Star it</h3>
          <p>One press. It is how the next person finds Open Bio.</p>
          {star}
        </div>
        <div>
          <h3>Check a fact</h3>
          <p>Work in biology or medicine? Tell us what is right and what is wrong, one question at a time.</p>
          <Link className="pill" href="/map?review">
            Start checking
          </Link>
        </div>
        <div>
          <h3>Build a piece</h3>
          <p>Code, draw or write. Every open issue says where to start, and you may use a coding agent.</p>
          <a className="pill" href={`${REPO}/issues`}>
            Pick an issue
          </a>
        </div>
      </div>
      {!!issues.length && (
        <div className="open">
          <h3>Good ones to start with</h3>
          <ul>
            {issues.map((i) => (
              <li key={i.number}>
                <a href={i.html_url}>
                  {i.title}
                  <NextIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
