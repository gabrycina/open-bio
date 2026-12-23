import { useEffect, useRef, useState, type ComponentProps, type ReactNode, type Ref } from 'react'
import { SOURCE_NAME, sourceUrl, type Source } from '../../content/citations'
import { formatLength } from '../../engine/units'
import {
  CenterIcon,
  CloseIcon,
  LinkIcon,
  PauseIcon,
  PlayIcon,
  ReviewIcon,
  SearchIcon,
  ShareIcon,
  StageIcon,
} from '../../ui/icons'
import { Link } from '../../ui/Link'
import { go } from '../../ui/router'
import { placeById } from '../places'
import type { Kind, Place, View } from '../types'
import { views } from '../views'
import { Board } from './boards'
import {
  REPO,
  MINIS,
  checks,
  drawUrl,
  find,
  inside,
  miniOf,
  topicById,
  topics,
  reviewers,
  stageOf,
  status,
  thumbOf,
  tileOf,
  type Found,
  type Topic,
} from './library'
import { beside, pathOf } from './route'

/** fetches a place, and the large picture on its card, before it is opened */
type Warm = (place: string, picture?: string) => void
export const KIND: Record<Kind, string> = {
  place: 'A look around',
  process: 'Something that happens',
  comparison: 'Side by side',
  data: 'What was measured',
  zoom: 'How sizes connect',
}
const BASIS = { measured: 'Measured', modelled: 'Worked out from data', illustrated: 'Drawn to explain' }

/** A tiny picture, cut from the one sheet that holds them all. */
export function Mini({ id }: { id: string }) {
  const at = miniOf(id)
  return (
    <i
      className="mini"
      style={at && ({ backgroundImage: `url(${MINIS})`, '--x': at.x, '--y': at.y } as React.CSSProperties)}
    />
  )
}

// ---- search -------------------------------------------------------------------
export function SearchField({
  ref,
  value,
  title,
  onChange,
  onFocus,
  onClose,
}: {
  ref: Ref<HTMLInputElement>
  value: string
  /** what is open now, shown while nobody is typing */
  title?: string
  onChange(q: string): void
  onFocus(on: boolean): void
  /** there is something open that the cross can close */
  onClose?(): void
}) {
  const [typing, setTyping] = useState(false),
    focus = (on: boolean) => {
      setTyping(on)
      onFocus(on)
    }
  return (
    <label className="field">
      <SearchIcon />
      <input
        ref={ref}
        value={typing ? value : value || title || ''}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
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
      {(value || onClose) && (
        <button
          type="button"
          onClick={() => (value ? onChange('') : onClose!())}
          aria-label={value ? 'Clear the search' : 'Close'}
        >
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
      : pathOf.topic(f.topic.id)

/** Somewhere to start for a visitor who has not been anywhere yet. */
const STARTS: Found[] = ['nucleus', 'membrane', 'mitochondrion', 'dna', 'ribosome'].map((id) => ({
  type: 'place',
  place: placeById.get(id)!,
}))

const suggest = (recent: Found[]) => {
  const been = new Set(recent.map(hrefOf)),
    path = location.pathname
  return [...recent, ...STARTS.filter((f) => !been.has(hrefOf(f)))]
    .filter((f) => hrefOf(f) !== path)
    .slice(0, 6)
}

export function Results({
  query,
  recent,
  onDone,
  warm,
}: {
  query: string
  recent: Found[]
  onDone(): void
  warm: Warm
}) {
  const asked = !!query.trim(),
    found = asked ? find(query) : suggest(recent),
    [at, setAt] = useState(asked ? 0 : -1),
    list = useRef<HTMLUListElement>(null)
  useEffect(() => setAt(asked ? 0 : -1), [query])
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: 'nearest' })
    const f = found[at]
    if (f && f.type !== 'idea') f.type === 'view' ? warm(f.view.place, f.view.id) : warm(f.place.id)
  }, [at, query])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') setAt((i) => Math.min(found.length - 1, i + 1))
      else if (e.key === 'ArrowUp') setAt((i) => Math.max(0, i - 1))
      else if (e.key === 'Enter' && found[at]) {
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
    // pressing a row must not take the cursor out of the search box before the click lands
    <ul className="results" ref={list} onMouseDown={(e) => e.preventDefault()}>
      {found.map((f, i) => {
        const id = f.type === 'view' ? f.view.id : f.type === 'place' ? f.place.id : f.idea.text
        return (
          <li key={f.type + id} aria-selected={i === at}>
            <Link href={hrefOf(f)} onClick={onDone} onPointerEnter={() => setAt(i)}>
              {f.type === 'idea' ? (
                <i className="mini none">
                  <StageIcon stage="open" />
                </i>
              ) : (
                <Mini id={id} />
              )}
              <span>
                <b>{f.type === 'view' ? f.view.title : f.type === 'place' ? f.place.name : f.idea.text}</b>
                <small>
                  {f.type === 'view'
                    ? `Idea in ${lower(topicById.get(f.view.topic)!.name)}`
                    : f.type === 'place'
                      ? `Place, ${across(f.place)}`
                      : `${f.topic.name}, not drawn yet`}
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
const across = (p: Place) =>
  p.mixed ? 'Not to scale' : `${formatLength(tidySize((p.across ?? 2 * p.radius) * p.unit))} across`
/** Two digits are all a drawing can promise. */
const tidySize = (m: number) => Number(m.toPrecision(2))

function Cards({ list, warm, row }: { list: View[]; warm: Warm; row?: boolean }) {
  return (
    <ul className={row ? 'cards row' : 'cards'}>
      {list.map((v) => (
        <li key={v.id}>
          <Link
            href={pathOf.view(v)}
            onPointerEnter={() => warm(v.place, v.id)}
            onFocus={() => warm(v.place, v.id)}
          >
            <img src={tileOf(v.id)} alt="" loading="lazy" />
            <b>{v.title}</b>
          </Link>
        </li>
      ))}
    </ul>
  )
}

const WORD = { checked: 'Checked by an expert', drawn: 'On the map', open: 'Open to draw' }
const STAGES = ['checked', 'drawn', 'open'] as const
/** What the three marks mean, and how much there is of each. */
function Legend() {
  const count = { checked: 0, drawn: 0, open: 0 }
  for (const t of topics) for (const i of t.ideas) count[stageOf(i.views)]++
  return (
    <ul className="legend">
      {(count.open ? STAGES : STAGES.slice(0, 2)).map((s) => (
        <li key={s} title={WORD[s]}>
          <StageIcon stage={s} />
          <b>{count[s]}</b> {{ checked: 'checked', drawn: 'on the map', open: 'to draw' }[s]}
        </li>
      ))}
    </ul>
  )
}

/** Every topic, and how far each one is. On a phone this is also the first thing below the map. */
export function TopicsPanel({ lead, warm }: { lead?: string; warm: Warm }) {
  const areas = [...new Set(topics.map((t) => t.area))]
  return (
    <>
      {lead ? <p className="lead">{lead}</p> : <h1>Topics</h1>}
      <Legend />
      {areas.map((area) => (
        <section className="area" key={area}>
          <h2>{area}</h2>
          <ul className="topics">
            {topics
              .filter((t) => t.area === area)
              .map((t) => {
                const stage = stageOf(t.views),
                  left = t.ideas.filter((i) => !i.views.length).length
                return (
                  <li key={t.id} className={stage}>
                    <Link href={pathOf.topic(t.id)} title={WORD[stage]}>
                      <StageIcon stage={stage} />
                      <span>{t.name}</span>
                      <small>{left ? `${left} to draw` : `${t.ideas.length} ideas`}</small>
                    </Link>
                    {!!t.views.length && <Cards list={t.views} warm={warm} row />}
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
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

export function TopicPanel({ topic, warm }: { topic: Topic; warm: Warm }) {
  const waiting = topic.ideas.filter((i) => !i.views.length),
    at = topics.indexOf(topic),
    [back, next] = [topics[at - 1], topics[at + 1]]
  return (
    <>
      <h1>{topic.name}</h1>
      <p className="sub">{topic.area}</p>
      {!!topic.views.length && <Cards list={topic.views} warm={warm} />}
      {!!waiting.length && (
        <section>
          <h2>Open to draw</h2>
          <p className="fine">
            Know one of these well? Take it, and it goes on the map with your name.{' '}
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>How it works</a>
          </p>
          <ul className="ideas">
            {waiting.map((i) => (
              <li key={i.text}>
                <a href={drawUrl(topic, i)} target="_blank" rel="noreferrer">
                  <StageIcon stage="open" />
                  <span>
                    {i.text}
                    <small>{KIND[i.kind]}</small>
                  </span>
                  <em>Draw it</em>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <nav className="steps">
        {back ? <Link href={pathOf.topic(back.id)}>{back.name}</Link> : <span />}
        {next && (
          <Link className="next" href={pathOf.topic(next.id)}>
            {next.name}
          </Link>
        )}
      </nav>
    </>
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
function Trust({ targets }: { targets: string[] }) {
  const done = targets.filter((t) => status.items[t].state === 'checked').length
  return (
    <p className="trust">
      <StageIcon stage={done === targets.length ? 'checked' : 'drawn'} />
      {done === 0
        ? 'Not checked by an expert yet'
        : done === targets.length
          ? 'Everything here is checked by experts'
          : `${done} of ${targets.length} things checked by experts`}
    </p>
  )
}

/** What a visitor can do with the thing that is open. */
export interface Actions {
  center(): void
  review(): void
  /** only for things that move */
  play?(): void
  playing: boolean
}
function Act({
  icon,
  main,
  children,
  ...rest
}: { icon: ReactNode; main?: boolean } & ComponentProps<'button'>) {
  return (
    <button className={main ? 'main' : undefined} {...rest}>
      <i>{icon}</i>
      {children}
    </button>
  )
}
function Share() {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const later = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(later)
  }, [done])
  return (
    <Act
      icon={<ShareIcon />}
      title="Copy the link"
      onClick={() =>
        navigator.clipboard.writeText(location.origin + location.pathname).then(() => setDone(true))
      }
    >
      <span aria-live="polite">{done ? 'Copied' : 'Share'}</span>
    </Act>
  )
}

/** One thing on the map: its picture, its name, what can be done with it, and tabs. */
function Card({
  id,
  title,
  sub,
  targets,
  act,
  tabs,
}: {
  id: string
  title: string
  sub: ReactNode
  targets: string[]
  act: Actions
  tabs: [name: string, body: ReactNode][]
}) {
  const [at, setAt] = useState(0)
  return (
    <>
      <img className="hero" src={thumbOf(id)} alt="" />
      <h1>{title}</h1>
      <p className="sub">{sub}</p>
      <Trust targets={targets} />
      <div className="tabs" role="group" aria-label="Show">
        {tabs.map(([name], i) => (
          <button key={name} aria-pressed={i === at} onClick={() => setAt(i)}>
            {name}
          </button>
        ))}
      </div>
      {at === 0 && (
        <div className="acts">
          {act.play && (
            <Act main icon={act.playing ? <PauseIcon /> : <PlayIcon />} onClick={act.play}>
              {act.playing ? 'Pause' : 'Play'}
            </Act>
          )}
          <Act
            main={!act.play}
            icon={<CenterIcon />}
            title="Bring it back to the middle"
            onClick={act.center}
          >
            Center
          </Act>
          <Act icon={<ReviewIcon />} title="Say what is right and wrong here" onClick={act.review}>
            Check
          </Act>
          <Share />
        </div>
      )}
      {tabs[at][1]}
    </>
  )
}

export function IdeaPanel({
  view,
  show,
  act,
  warm,
}: {
  view: View
  show(target: string): void
  act: Actions
  warm: Warm
}) {
  const topic = topicById.get(view.topic)!,
    place = placeById.get(view.place)!,
    next = beside(view, 1)
  return (
    <Card
      id={view.id}
      title={view.title}
      sub={
        <>
          Idea in <Link href={pathOf.topic(topic.id)}>{lower(topic.name)}</Link>
        </>
      }
      targets={checks.ofView.get(view.id)!.map((c) => c.target)}
      act={act}
      tabs={[
        [
          'Overview',
          <>
            <p className="lead">{view.caption}</p>
            {view.board && <Board of={view.board} />}
            <section>
              <h2>What the picture simplifies</h2>
              <ul className="plain">
                {view.simplified.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
            <section>
              <h2>On the map</h2>
              <Rows list={[place]} warm={warm} />
            </section>
            {next && (
              <section>
                <h2>Next idea</h2>
                <ul className="results places">
                  <li>
                    <Link href={pathOf.view(next)} onPointerEnter={() => warm(next.place, next.id)}>
                      <Mini id={next.id} />
                      <span>
                        <b>{next.title}</b>
                        <small>{topicById.get(next.topic)!.name}</small>
                      </span>
                    </Link>
                  </li>
                </ul>
              </section>
            )}
          </>,
        ],
        [
          'Facts',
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
          </ul>,
        ],
      ]}
    />
  )
}

// ---- one place ----------------------------------------------------------------
const lower = (s: string) => s.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())
function Rows({ list, warm }: { list: Place[]; warm: Warm }) {
  return (
    <ul className="results places">
      {list.map((p) => (
        <li key={p.id}>
          <Link href={pathOf.place(p.id)} onPointerEnter={() => warm(p.id)}>
            <Mini id={p.id} />
            <span>
              <b>{p.name}</b>
              <small>{across(p)}</small>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
export function PlacePanel({ place, act, warm }: { place: Place; act: Actions; warm: Warm }) {
  const ideas = views.filter((v) => v.place === place.id),
    within = inside(place.id),
    up = place.in && placeById.get(place.in)
  return (
    <Card
      id={place.id}
      title={place.name}
      sub={
        <>
          {across(place)}
          {up && !!up.levels.length && (
            <>
              , in the <Link href={pathOf.place(up.id)}>{lower(up.name)}</Link>
            </>
          )}
        </>
      }
      targets={[`place:${place.id}`]}
      act={act}
      tabs={[
        [
          'Overview',
          <>
            <p className="lead">{place.about}</p>
            {!!within.length && (
              <section>
                <h2>Go inside</h2>
                <Rows list={within} warm={warm} />
              </section>
            )}
            {!!ideas.length && (
              <section>
                <h2>Ideas shown here</h2>
                <Cards list={ideas} warm={warm} />
              </section>
            )}
          </>,
        ],
        [
          'Sources',
          <>
            <p className="lead">Where the shape comes from.</p>
            {place.sources.map((s) => (
              <SourceLine key={s.type + s.id + s.locator} source={s} />
            ))}
            <p className="fine">
              <State target={`place:${place.id}`} />
            </p>
          </>,
        ],
      ]}
    />
  )
}
