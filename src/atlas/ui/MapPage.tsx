// The whole site is this page: one picture of biology with a panel beside it. The address
// names a place or an idea, and changing it flies the camera there.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './map.css'
import { formatLength, niceBar } from '../../engine/units'
import {
  BackIcon,
  CloseIcon,
  HomeIcon,
  Logo,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  ReviewIcon,
  StarLineIcon,
} from '../../ui/icons'
import { Link } from '../../ui/Link'
import { go } from '../../ui/router'
import type { Goal } from '../engine/messages'
import { pathTo, placeById } from '../places'
import { checks, fetchMinis, inside, thumbOf } from './library'
import { deeperThan, HomePanel, IdeaPanel, PlacePanel, Results, SearchField, TopicPanel } from './panels'
import { Rail, useRecent } from './Rail'
import { checksHere, goalOfCheck, pinsOf, ReviewPanel, useAnswers } from './review'
import { beside, goalOf, pathOf, subjectOf, visitPlace } from './route'
import { openStar, StarCard } from './StarCard'
import { Still } from './Still'
import { Tags } from './Tags'
import { useMap, type MapControls } from './useMap'

const RAIL = 78,
  PANEL = 408,
  narrow = matchMedia('(max-width: 899px)')
function useNarrow() {
  const [is, set] = useState(narrow.matches)
  useEffect(() => {
    const f = () => set(narrow.matches)
    narrow.addEventListener('change', f)
    return () => narrow.removeEventListener('change', f)
  }, [])
  return is
}
type Sheet = 'low' | 'half' | 'full'

export function MapPage({ path, search }: { path: string; search: string }) {
  const subject = useMemo(() => subjectOf(path + search), [path, search]),
    moment = subject.type === 'view' ? subject.moment : undefined,
    destination = moment === undefined ? path : `${path}?at=${moment}`,
    small = useNarrow(),
    [open, setOpen] = useState(true),
    [sheet, setSheet] = useState<Sheet>('half'),
    [tall, setTall] = useState(innerHeight),
    [query, setQuery] = useState(''),
    [searching, setSearching] = useState(false),
    recent = useRecent(path),
    [reviewing, setReviewing] = useState(() => new URLSearchParams(location.search).has('review')),
    [active, setActive] = useState<string>(),
    answers = useAnswers(),
    box = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null),
    first = useRef<Goal>(goalOf(subject) ?? { place: 'cell' }),
    // where each list was left, for the way back to it
    scrolls = useRef(new Map<string, number>()),
    sheetHeight = sheet === 'low' ? 86 : Math.round(tall * (sheet === 'half' ? 0.46 : 0.9)),
    cover = useMemo(
      () =>
        small
          ? { left: 0, bottom: sheet === 'full' ? Math.round(tall * 0.46) : sheetHeight }
          : { left: RAIL + (open ? PANEL : 0), bottom: 0 },
      [small, open, sheet, sheetHeight, tall],
    ),
    [state, map] = useMap(box, first.current, cover, visitPlace)

  useEffect(() => {
    const f = () => setTall(innerHeight)
    addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, [])

  // ---- the address moves the camera ---------------------------------------------
  const flown = useRef(destination)
  useEffect(() => {
    if (flown.current === destination) return
    flown.current = destination
    setQuery('')
    setOpen(true)
    // while reviewing, the first open question decides where to look
    if (reviewing && checksHere(subject).length) return
    setActive(undefined)
    // back at the list from one of its ideas: what is on the map belongs to it already
    if (subject.type === 'topic' && subject.topic.views.some((v) => v.place === state.here))
      return map.send({ type: 'pause' })
    const goal = goalOf(subject)
    if (goal) map.send({ type: 'fly', ...goal })
    if (subject.type === 'missing') document.title = 'Open Bio'
  }, [destination, subject, map])
  // what comes next is fetched while this is being read
  useEffect(() => {
    if (state.phase !== 'ready' || subject.type !== 'view') return
    const next = beside(subject.view, 1),
      later = setTimeout(() => next && map.send({ type: 'warm', place: next.place }), 1500)
    return () => clearTimeout(later)
  }, [subject, state.phase, map])
  // the pictures for the search list are there before anybody opens it
  useEffect(() => {
    if (state.phase === 'ready') fetchMinis()
  }, [state.phase])
  const warm = useCallback(
      (place: string, picture = place) => {
        map.send({ type: 'warm', place })
        const large = !small && thumbOf(picture)
        if (large) new Image().src = large
      },
      [map, small],
    ),
    again = () => map.send({ type: 'back' })

  /** one step towards the start */
  const up = () => {
    if (reviewing) return review(false)
    const above = subject.type === 'place' && subject.place.in
    go(
      subject.type === 'view'
        ? pathOf.topic(subject.view.topic)
        : above && above !== 'cell' && placeById.get(above)!.levels.length
          ? pathOf.place(above)
          : pathOf.home,
    )
  }
  // Hands on the map move the panel along: it always tells about what is in front of you. An
  // idea stays open while somebody looks around it.
  const at = useRef<string>(undefined)
  useEffect(
    () =>
      map.onFrame(({ here, rest, touched }) => {
        if (!touched) return void (at.current = here)
        if (!rest || here === at.current) return
        at.current = here
        if (reviewing || !['home', 'place'].includes(subject.type)) return
        const to = here === 'cell' || here === 'world' ? pathOf.home : pathOf.place(here)
        flown.current = to
        go(to, true)
      }),
    [map, subject, reviewing],
  )
  const done = () => {
    setQuery('')
    input.current?.blur()
  }

  // ---- review --------------------------------------------------------------------
  const list = useMemo(() => checksHere(subject), [subject])
  // the address says so too, so a reload or a shared link stays in review
  useEffect(() => {
    const parts = [reviewing ? 'review' : '', moment === undefined ? '' : `at=${moment}`].filter(Boolean),
      query = parts.length ? `?${parts.join('&')}` : ''
    if (location.search !== query) history.replaceState(null, '', location.pathname + query)
  }, [path, reviewing, moment])
  const select = useCallback(
    (target: string) => {
      setActive(target)
      const c = checks.all.find((x) => x.target === target)
      if (c) map.send({ type: 'fly', ...goalOfCheck(c) })
    },
    [map],
  )
  // a question picked before the map was up
  useEffect(() => {
    if (state.phase === 'ready' && active) select(active)
  }, [state.phase])
  useEffect(() => {
    map.send({ type: 'pins', pins: reviewing ? pinsOf(list, active) : [] })
  }, [map, reviewing, list, active, state.phase])
  const review = (on: boolean) => {
    setReviewing(on)
    setActive(undefined)
    setQuery('')
    if (small && sheet === 'low') setSheet('half')
    if (on) setOpen(true)
  }
  const left = useMemo(() => {
    if (!reviewing) return
    const out: Record<string, number> = {}
    for (const c of checks.all) if (!answers.now[c.target]) out[c.place.id] = (out[c.place.id] ?? 0) + 1
    return out
  }, [reviewing, answers.now])

  // ---- keys ----------------------------------------------------------------------
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement,
        typing = t.matches('input:not([type=range]):not([type=checkbox]), textarea')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        input.current?.focus()
      } else if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      else if (e.key === '+' || e.key === '=') closer(0.5)
      else if (e.key === '-') map.send({ type: 'zoom', amount: -0.5, x: 0.5, y: 0.5 })
      else if (e.key === 'r') review(!reviewing)
      else if (e.key === 'Escape') up()
      else if (e.key === ' ' && subject.type === 'view' && subject.view.story && !t.matches('button, a'))
        map.send({ type: state.playing ? 'pause' : 'play' })
      else if (
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
        subject.type === 'view' &&
        !t.matches('input')
      ) {
        const v = beside(subject.view, e.key === 'ArrowRight' ? 1 : -1)
        if (v) go(pathOf.view(v))
      } else return
      e.preventDefault()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const title =
    subject.type === 'view'
      ? subject.view.title
      : subject.type === 'place'
        ? subject.place.name
        : subject.type === 'topic'
          ? subject.topic.name
          : undefined
  useEffect(() => {
    document.title = title ? `${title} | Open Bio` : 'Open Bio: one connected picture of biology'
  }, [title])

  // a link with the short id of an idea shows the full address
  useEffect(() => {
    if (subject.type === 'view') go(pathOf.view(subject.view) + location.search, true)
  }, [subject])

  const poster = thumbOf(first.current.view ?? first.current.place),
    fit = Math.max(
      tall / (tall - cover.bottom),
      ((first.current.shot?.wide ?? placeById.get(first.current.place)!.shot?.wide ?? 1.2) * tall) /
        (innerWidth - cover.left),
    ),
    story = subject.type === 'view' && !!subject.view.story
  const results = <Results query={query} recent={recent} onDone={done} warm={warm} />,
    check = () => review(true),
    // an idea whose picture somebody zoomed away from
    strayed = subject.type === 'view' && state.touched && state.here !== subject.view.place,
    into =
      subject.type === 'home'
        ? 'nucleus'
        : subject.type === 'place'
          ? deeperThan(subject.place)?.id
          : undefined,
    /** The + does what the black button does, in smaller steps. What lies beside this place
     *  and not inside it cannot be zoomed into, so there it goes in one. */
    closer = (amount: number) => {
      const next = subject.type === 'place' ? deeperThan(subject.place) : undefined
      if (next && (next.quiet || !inside(state.here).includes(next))) go(pathOf.place(next.id))
      else map.send({ type: 'zoom', amount, x: 0.5, y: 0.5, into })
    },
    finding = small && (searching || !!query.trim())
  let body: React.ReactNode
  if (finding) body = results
  else if (reviewing)
    body = (
      <ReviewPanel
        subject={subject}
        list={list}
        active={active}
        here={state.here}
        touched={state.touched}
        answers={answers}
        select={select}
      />
    )
  else if (subject.type === 'view')
    body = (
      <IdeaPanel
        view={subject.view}
        active={active}
        show={select}
        check={check}
        warm={warm}
        moment={() => map.storyMoment(subject.view.id)}
      />
    )
  else if (subject.type === 'place') body = <PlacePanel place={subject.place} check={check} warm={warm} />
  else if (subject.type === 'topic') body = <TopicPanel topic={subject.topic} warm={warm} />
  else
    body = (
      <HomePanel
        lead={
          subject.type === 'missing'
            ? 'That address does not lead anywhere. Search, or pick a topic.'
            : 'One connected picture, from a whole cell down to its atoms. Pick a topic, or zoom into the map.'
        }
        warm={warm}
        more={
          small && (
            <section>
              <h2>Take part</h2>
              <p className="pair">
                <button className="button" onClick={check}>
                  <ReviewIcon /> Check the map
                </button>
                <button className="button" onClick={openStar}>
                  <StarLineIcon /> Star
                </button>
              </p>
            </section>
          )
        }
      />
    )
  const key = finding ? 'search' : reviewing ? 'review' + path : subject.type === 'home' ? pathOf.home : path,
    field = (
      <SearchField
        ref={input}
        value={query}
        onFocus={(on) => {
          setSearching(on)
          if (small && on && sheet === 'low') setSheet('half')
        }}
        onChange={setQuery}
      />
    ),
    trail = pathTo(state.here).slice(1)

  return (
    <div
      className={`map${open ? '' : ' shut'}${small ? ' small' : ''}`}
      style={{ '--left': `${cover.left}px` } as React.CSSProperties}
    >
      <div className={`canvas${state.over ? ' over' : ''}`} ref={box}>
        {state.phase !== 'ready' && poster && (
          <img
            className="poster"
            src={poster}
            alt=""
            style={{
              height: tall / fit,
              left: (innerWidth + cover.left) / 2,
              top: (tall - cover.bottom) / 2,
            }}
          />
        )}
        <Still map={map} cover={cover} />
        <Tags map={map} cover={cover} open={left} onPlace={visitPlace} onPin={select} />
      </div>
      {state.phase === 'failed' && <p className="notice">{state.message}</p>}

      <aside
        className={`panel ${sheet}${reviewing ? ' reviewing' : ''}`}
        style={small ? { height: sheetHeight } : undefined}
        aria-label={reviewing ? 'Review' : 'Search and details'}
      >
        {small && <Grip sheet={sheet} set={setSheet} />}
        {small && (
          <header>
            <Link href="/" className="logo" aria-label="Open Bio" onClick={() => setQuery('')}>
              <Logo />
            </Link>
            {field}
          </header>
        )}
        <div
          className="body"
          key={key}
          ref={(el) => {
            if (el && subject.type !== 'view') el.scrollTop = scrolls.current.get(key) ?? 0
          }}
          onScroll={(e) => scrolls.current.set(key, e.currentTarget.scrollTop)}
        >
          {body}
        </div>
      </aside>
      {!small && (
        <>
          <Rail path={path} reviewing={reviewing} onReview={review} />
          <div className={`search${searching ? ' open' : ''}`}>
            {field}
            {searching && <div className="found">{results}</div>}
          </div>
        </>
      )}
      {!small && (
        <button
          className="fold"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Hide the panel' : 'Show the panel'}
          title={open ? 'Hide the panel' : 'Show the panel'}
        >
          <svg viewBox="0 0 8 14" width="8" height="14" aria-hidden="true">
            <path
              d={open ? 'M7 1L1 7l6 6' : 'M1 1l6 6-6 6'}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </svg>
        </button>
      )}

      {trail.length > 1 && (
        <nav className="trail" aria-label="Where you are">
          {trail.map((p) => (
            <Link key={p.id} href={pathOf.place(p.id)} aria-current={p.id === state.here || undefined}>
              {p.name}
            </Link>
          ))}
        </nav>
      )}
      {reviewing && (
        <button className="review-switch on" onClick={() => review(false)}>
          <CloseIcon />
          Stop reviewing
        </button>
      )}

      {strayed && (
        <button
          className="return"
          style={{ bottom: cover.bottom + 18, left: `calc(50% + ${cover.left / 2}px)` }}
          onClick={again}
        >
          <BackIcon />
          Back to this idea
        </button>
      )}
      {story && !strayed && state.phase === 'ready' && (
        <Story map={map} playing={state.playing} name={title ?? ''} bottom={cover.bottom} left={cover.left} />
      )}
      <div className={`tools${state.touched ? ' moved' : ''}`} style={{ bottom: cover.bottom + 16 }}>
        {!placeById.get(state.here)?.mixed && <Scale map={map} />}
        <div>
          <button onClick={() => closer(0.7)} aria-label="Zoom in">
            <PlusIcon />
          </button>
          <button
            onClick={() => map.send({ type: 'zoom', amount: -0.7, x: 0.5, y: 0.5 })}
            aria-label="Zoom out"
          >
            <MinusIcon />
          </button>
          <button onClick={again} aria-label="Back to the starting view" title="Back to the starting view">
            <HomeIcon />
          </button>
        </div>
      </div>
      <StarCard
        seen={recent.length}
        // never over a picture somebody is looking at
        busy={!['home', 'topic'].includes(subject.type) || reviewing || searching || state.phase !== 'ready'}
      />
      <p className="sr" aria-live="polite">
        {placeById.get(state.here)?.name}
      </p>
    </div>
  )
}

function Grip({ sheet, set }: { sheet: Sheet; set(s: Sheet): void }) {
  const from = useRef(0),
    order: Sheet[] = ['low', 'half', 'full']
  return (
    <button
      className="grip"
      aria-label={sheet === 'full' ? 'Make the panel smaller' : 'Make the panel larger'}
      onPointerDown={(e) => {
        from.current = e.clientY
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerUp={(e) => {
        const by = e.clientY - from.current,
          i = order.indexOf(sheet)
        if (Math.abs(by) < 8) set(sheet === 'half' ? 'full' : 'half')
        else
          set(
            order[
              Math.max(0, Math.min(2, i + (by < 0 ? 1 : -1) * (Math.abs(by) > innerHeight * 0.4 ? 2 : 1)))
            ],
          )
      }}
      onKeyDown={(e) => e.key === 'Enter' && set(sheet === 'half' ? 'full' : 'half')}
    />
  )
}

/** Play, pause and drag through something that happens over time. */
function Story({
  map,
  playing,
  name,
  bottom,
  left,
}: {
  map: MapControls
  playing: boolean
  name: string
  bottom: number
  left: number
}) {
  const range = useRef<HTMLInputElement>(null)
  useEffect(
    () =>
      map.onFrame(({ story }) => {
        const el = range.current
        if (!el) return
        el.value = String(story)
        el.style.setProperty('--done', `${story * 100}%`)
      }),
    [map],
  )
  return (
    <div className="story" style={{ bottom: bottom + 18, left: `calc(50% + ${left / 2}px)` }}>
      <button
        onClick={() => map.send({ type: playing ? 'pause' : 'play' })}
        aria-label={playing ? 'Pause' : 'Play'}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <input
        ref={range}
        type="range"
        min="0"
        max="1"
        step="0.001"
        defaultValue="0"
        aria-label={`Moment in: ${name}`}
        onInput={(e) => map.send({ type: 'story', at: Number(e.currentTarget.value) })}
      />
    </div>
  )
}

/** A length you can hold against the picture. */
function Scale({ map }: { map: MapControls }) {
  const root = useRef<HTMLParagraphElement>(null)
  useEffect(
    () =>
      map.onFrame(({ height }) => {
        const el = root.current!,
          each = height / innerHeight,
          bar = niceBar(each * 130),
          text = formatLength(bar)
        el.style.setProperty('--w', `${(bar / each).toFixed(1)}px`)
        if (el.textContent !== text) el.textContent = text
      }),
    [map],
  )
  return <p className="scale" ref={root} title="Length of this bar at the point you are looking at" />
}
