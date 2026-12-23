import { useEffect, useRef, useState, type Ref } from 'react'
import { SOURCE_NAME, sourceUrl, type Source } from '../../content/citations'
import { formatLength } from '../../engine/units'
import { CloseIcon, LinkIcon, SearchIcon } from '../../ui/icons'
import { Link } from '../../ui/Link'
import { go } from '../../ui/router'
import { placeById } from '../places'
import type { Kind, Place, View } from '../types'
import { views } from '../views'
import { BOARDS } from './boards'
import {
  checks,
  find,
  inside,
  lectureByNumber,
  lectures,
  reviewers,
  status,
  thumbOf,
  type Found,
  type Lecture,
} from './library'
import { beside, pathOf } from './route'

type Warm = (place: string) => void
const REPO = 'https://github.com/gabrycina/open-bio'
export const KIND: Record<Kind, string> = {
  place: 'A look around',
  process: 'Something that happens',
  comparison: 'Side by side',
  data: 'What was measured',
  zoom: 'How sizes connect',
}
const BASIS = { measured: 'Measured', modelled: 'Worked out from data', illustrated: 'Drawn to explain' }

// ---- search -------------------------------------------------------------------
export function SearchField({
  ref,
  value,
  onChange,
}: {
  ref: Ref<HTMLInputElement>
  value: string
  onChange(q: string): void
}) {
  return (
    <label className="field">
      <SearchIcon />
      <input
        ref={ref}
        value={value}
        placeholder="Search the map"
        aria-label="Search places and ideas"
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onChange('')
            e.currentTarget.blur()
          }
        }}
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear the search">
          <CloseIcon />
        </button>
      )}
    </label>
  )
}
const hrefOf = (f: Found) =>
  f.type === 'view'
    ? pathOf.view(f.view)
    : f.type === 'place'
      ? pathOf.place(f.place.id)
      : pathOf.lecture(f.lecture.number)

export function Results({ query, onDone, warm }: { query: string; onDone(): void; warm: Warm }) {
  const found = find(query),
    [at, setAt] = useState(0),
    list = useRef<HTMLUListElement>(null)
  useEffect(() => setAt(0), [query])
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: 'nearest' })
    const f = found[at]
    if (f && f.type !== 'idea') warm(f.type === 'view' ? f.view.place : f.place.id)
  }, [at, query])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') setAt((i) => Math.min(found.length - 1, i + 1))
      else if (e.key === 'ArrowUp') setAt((i) => Math.max(0, i - 1))
      else if (e.key === 'Enter' && found[at]) {
        ;(document.activeElement as HTMLElement | null)?.blur()
        go(hrefOf(found[at]))
        onDone()
      } else return
      e.preventDefault()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  if (!found.length)
    return (
      <p className="empty">
        Nothing on the map matches “{query.trim()}” yet. Try a broader word, such as membrane, DNA or protein.
      </p>
    )
  return (
    <ul className="results" ref={list}>
      {found.map((f, i) => {
        const id = f.type === 'view' ? f.view.id : f.type === 'place' ? f.place.id : f.idea.text,
          image = thumbOf(id)
        return (
          <li key={f.type + id} aria-selected={i === at}>
            <Link href={hrefOf(f)} onClick={onDone} onPointerEnter={() => setAt(i)}>
              {image ? <img src={image} alt="" /> : <i />}
              <span>
                <b>{f.type === 'view' ? f.view.title : f.type === 'place' ? f.place.name : f.idea.text}</b>
                <small>
                  {f.type === 'view'
                    ? `Idea in lecture ${f.view.lecture}`
                    : f.type === 'place'
                      ? `Place, ${across(f.place)}`
                      : `Lecture ${f.lecture.number}, not drawn yet`}
                </small>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// ---- lists --------------------------------------------------------------------
const across = (p: Place) => `${formatLength(tidySize(2 * p.radius * p.unit))} across`
/** Two digits are all a drawing can promise. */
const tidySize = (m: number) => Number(m.toPrecision(2))

function Cards({ list, warm }: { list: View[]; warm: Warm }) {
  return (
    <ul className="cards">
      {list.map((v) => (
        <li key={v.id}>
          <Link href={pathOf.view(v)} onPointerEnter={() => warm(v.place)} onFocus={() => warm(v.place)}>
            <img src={thumbOf(v.id)} alt="" loading="lazy" />
            <b>{v.title}</b>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function HomePanel({ missing, warm }: { missing: boolean; warm: Warm }) {
  const drawn = lectures.filter((l) => l.views.length)
  return (
    <>
      <p className="lead">
        {missing
          ? 'That address does not lead anywhere. Search, or pick one of these.'
          : 'One connected picture of biology. Search for something, click a name on the map, or start with a lecture.'}
      </p>
      {drawn.map((l) => (
        <section key={l.number}>
          <h2>
            <Link href={pathOf.lecture(l.number)}>{l.topic}</Link>
          </h2>
          <Cards list={l.views} warm={warm} />
        </section>
      ))}
      <section>
        <h2>All {lectures.length} lectures</h2>
        <p className="fine">
          In the order of{' '}
          <a href="https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/">MIT 7.016</a>. Open Bio
          is independent and not affiliated with MIT.
        </p>
        <ol className="lectures">
          {lectures.map((l) => (
            <li key={l.number} value={l.number} className={l.views.length ? 'drawn' : undefined}>
              <Link href={pathOf.lecture(l.number)}>
                <span>{l.number}</span>
                {l.topic}
                {!!l.views.length && <small>Drawn</small>}
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <footer className="fine">
        <p>
          <Link href="/reviewers">How checking works</Link> <a href={REPO}>Code on GitHub</a>
        </p>
        <p>
          Earlier zooms: <Link href="/scene/lung-to-kras-g12c">lung to KRAS G12C</Link>,{' '}
          <Link href="/scene/lymph-node-tcr">lymph node to T cell receptor</Link>
        </p>
      </footer>
    </>
  )
}

/** The recording, opened at the minute the idea comes up, is on the lecture's own page. */
export function LecturePanel({ lecture, warm }: { lecture: Lecture; warm: Warm }) {
  const waiting = lecture.ideas.filter((i) => !i.views.length)
  return (
    <>
      <h1>{lecture.topic}</h1>
      <p className="fine">
        Lecture {lecture.number} of {lectures.length}.{' '}
        <a href={lecture.url} target="_blank" rel="noreferrer">
          Watch it at MIT OpenCourseWare
        </a>
      </p>
      {!!lecture.views.length && <Cards list={lecture.views} warm={warm} />}
      {!!waiting.length && (
        <section>
          <h2>{lecture.views.length ? 'Not drawn yet' : 'Ideas in this lecture, not drawn yet'}</h2>
          <ul className="ideas">
            {waiting.map((i) => (
              <li key={i.text}>
                {i.text}
                <small>
                  {KIND[i.kind]}, at {i.at}
                </small>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Steps back={lectureByNumber.get(lecture.number - 1)} next={lectureByNumber.get(lecture.number + 1)} />
    </>
  )
}
function Steps({ back, next }: { back?: Lecture; next?: Lecture }) {
  return (
    <nav className="steps">
      {back ? <Link href={pathOf.lecture(back.number)}>Lecture {back.number}</Link> : <span />}
      {next && (
        <Link className="next" href={pathOf.lecture(next.number)}>
          Lecture {next.number}
        </Link>
      )}
    </nav>
  )
}

// ---- one idea -----------------------------------------------------------------
export function SourceLine({ source }: { source: Source }) {
  return (
    <p className="source">
      <a href={sourceUrl(source)} target="_blank" rel="noreferrer">
        {SOURCE_NAME[source.type]}
        {source.type !== 'openstax' && ` ${source.id}`}
        <LinkIcon />
      </a>
      {source.locator}
    </p>
  )
}
export function State({ target }: { target: string }) {
  const { state, by } = status.items[target],
    who = by[0] && reviewers[by[0].reviewer]
  if (state === 'unchecked') return <>Not checked yet</>
  const word = { checked: 'Checked by', changed: 'Edited since it was checked by', disputed: 'Disputed by' }[
    state
  ]
  return (
    <span className={state}>
      {word} {who.name}, {who.role}
    </span>
  )
}
function Trust({ targets, review }: { targets: string[]; review(): void }) {
  const done = targets.filter((t) => status.items[t].state === 'checked').length
  return (
    <p className="trust">
      {done === 0
        ? 'No expert has checked this yet.'
        : done === targets.length
          ? 'Experts have checked everything here.'
          : `Experts have checked ${done} of ${targets.length} things here.`}{' '}
      <button onClick={review}>Check it yourself</button>
    </p>
  )
}

export function IdeaPanel({
  view,
  show,
  review,
  warm,
}: {
  view: View
  show(target: string): void
  review(): void
  warm: Warm
}) {
  const lecture = lectureByNumber.get(view.lecture)!,
    at = lecture.ideas.find((i) => i.text === view.idea)?.at,
    Board = view.board && BOARDS[view.board],
    place = placeById.get(view.place)!,
    next = beside(view, 1),
    back = beside(view, -1)
  return (
    <>
      <p className="up">
        <Link href={pathOf.lecture(lecture.number)}>{lecture.topic}</Link>
      </p>
      <h1>{view.title}</h1>
      <p className="lead">{view.caption}</p>
      {Board && <Board />}
      <Trust targets={checks.ofView.get(view.id)!.map((c) => c.target)} review={review} />
      <section>
        <h2>What this says, and where it comes from</h2>
        <ul className="claims">
          {view.claims.map((c) => (
            <li key={c.id}>
              <button onClick={() => show(`claim:${c.id}`)} title="Show it in the picture">
                {c.text}
              </button>
              {c.sources.map((s) => (
                <SourceLine key={s.type + s.id + s.locator} source={s} />
              ))}
              <p className="fine">
                {BASIS[c.basis]}. <State target={`claim:${c.id}`} />
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>What the picture simplifies</h2>
        <ul className="plain">
          {view.simplified.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <p className="fine">
        Drawn at: <Link href={pathOf.place(place.id)}>{place.name}</Link>
        {at && (
          <>
            . In the lecture at{' '}
            <a href={lecture.url} target="_blank" rel="noreferrer">
              {at}
            </a>
          </>
        )}
      </p>
      <nav className="steps">
        {back ? <Link href={pathOf.view(back)}>{back.title}</Link> : <span />}
        {next && (
          <Link className="next" href={pathOf.view(next)} onPointerEnter={() => warm(next.place)}>
            {next.title}
          </Link>
        )}
      </nav>
    </>
  )
}

// ---- one place ----------------------------------------------------------------
export function PlacePanel({ place, review, warm }: { place: Place; review(): void; warm: Warm }) {
  const ideas = views.filter((v) => v.place === place.id),
    within = inside(place.id),
    up = place.in && placeById.get(place.in)
  return (
    <>
      {up && !!up.levels.length && (
        <p className="up">
          In the{' '}
          <Link href={pathOf.place(up.id)}>{up.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}</Link>
        </p>
      )}
      <h1>{place.name}</h1>
      <p className="lead">{place.about}</p>
      <Trust targets={[`place:${place.id}`]} review={review} />
      {!!ideas.length && (
        <section>
          <h2>Ideas shown here</h2>
          <Cards list={ideas} warm={warm} />
        </section>
      )}
      {!!within.length && (
        <section>
          <h2>Go inside</h2>
          <ul className="results places">
            {within.map((p) => (
              <li key={p.id}>
                <Link href={pathOf.place(p.id)} onPointerEnter={() => warm(p.id)}>
                  <img src={thumbOf(p.id)} alt="" loading="lazy" />
                  <span>
                    <b>{p.name}</b>
                    <small>{across(p)}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2>Where the shape comes from</h2>
        {place.sources.map((s) => (
          <SourceLine key={s.type + s.id + s.locator} source={s} />
        ))}
      </section>
    </>
  )
}
