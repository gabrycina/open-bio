import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { SOURCE_NAME, sourceUrl, type Source } from '../../content/citations'
import { formatLength } from '../../engine/units'
import {
  BackIcon,
  CloseIcon,
  FocusIcon,
  LinkIcon,
  MinusIcon,
  NextIcon,
  PlusIcon,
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
import { HUE, legendFor, type ColorKey } from './legend'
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
  tileOf,
  type Found,
  type Hit,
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
  onChange,
  onFocus,
}: {
  ref: Ref<HTMLInputElement>
  value: string
  onChange(q: string): void
  onFocus(on: boolean): void
}) {
  return (
    <label className="field">
      <SearchIcon />
      <input
        ref={ref}
        value={value}
        onFocus={() => onFocus(true)}
        onBlur={() => onFocus(false)}
        placeholder="Search ideas and places"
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
      : pathOf.topic(f.topic.id)

/** Somewhere to start for a visitor who has not been anywhere yet. */
const STARTS: Found[] = ['nucleus', 'membrane', 'mitochondrion', 'dna', 'ribosome'].map((id) => ({
  type: 'place',
  place: placeById.get(id)!,
}))

const suggest = (recent: Found[]): Hit[] => {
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
    if (f?.type === 'view') warm(f.view.place, f.view.id)
    else if (f?.type === 'place') warm(f.place.id)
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
        const [id, name, kind] =
          f.type === 'view'
            ? [f.view.id, f.view.title, f.view.idea]
            : f.type === 'place'
              ? [f.place.id, f.place.name, `Place, ${across(f.place)}`]
              : f.type === 'topic'
                ? [f.topic.views[0]?.id ?? '', f.topic.name, `Topic, ${count(f.topic.views.length, 'idea')}`]
                : ['', f.idea.text, `${f.topic.name}, not drawn yet`]
        return (
          <li key={f.type + id + name} aria-selected={i === at}>
            <Link href={hrefOf(f)} onClick={onDone} onPointerEnter={() => setAt(i)}>
              {f.type === 'idea' ? (
                <i className="mini none">
                  <StageIcon stage="open" />
                </i>
              ) : (
                <Mini id={id} />
              )}
              <span>
                <b>{name}</b>
                <small>{f.type === 'topic' ? kind : (f.why ?? kind)}</small>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// ---- moving around ---------------------------------------------------------------
/** The top of every page but the first: the way back, always in the same spot. */
function Back({ href, to, children }: { href: string; to: string; children?: ReactNode }) {
  return (
    <div className="back">
      <Link href={href}>
        <BackIcon />
        <span>{to}</span>
      </Link>
      {children}
    </div>
  )
}
export interface Step {
  href: string
  /** what it does, as in "Next" */
  does: string
  name: string
  warm?(): void
}
/** The bottom of every page: one step back, and one large button for the way on. */
function Steps({ back, on, zoom }: { back?: Step; on?: Step; zoom?: boolean }) {
  return (
    <nav className="foot steps" aria-label="Go on">
      {back && (
        <Link href={back.href} title={`${back.does}: ${back.name}`} aria-label={`${back.does}: ${back.name}`}>
          {zoom ? <MinusIcon /> : <BackIcon />}
        </Link>
      )}
      {on && (
        <Link className="on" href={on.href} onPointerEnter={on.warm}>
          <span>
            <small>{on.does}</small>
            <b>{on.name}</b>
          </span>
          {zoom ? <PlusIcon /> : <NextIcon />}
        </Link>
      )}
    </nav>
  )
}

// ---- lists --------------------------------------------------------------------
const across = (p: Place) =>
  p.mixed ? 'Not to scale' : `${formatLength(tidySize((p.across ?? 2 * p.radius) * p.unit))} across`
/** Two digits are all a drawing can promise. */
const tidySize = (m: number) => Number(m.toPrecision(2))
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`

function Ideas({ list, warm }: { list: View[]; warm: Warm }) {
  // several ideas about one picture: the same picture again and again would say nothing
  const bare = list.length > 1 && list.every((v) => !v.shot && v.place === list[0].place)
  return (
    <ul className={bare ? 'ideas bare' : 'ideas'}>
      {list.map((v) => (
        <li key={v.id}>
          <Link
            href={pathOf.view(v)}
            onPointerEnter={() => warm(v.place, v.id)}
            onFocus={() => warm(v.place, v.id)}
          >
            {!bare && <img src={tileOf(v.id)} alt="" loading="lazy" />}
            <span>
              <b>{v.title}</b>
              <small>{v.idea}</small>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The first page: every topic, in reading order. */
export function HomePanel({ lead, warm, more }: { lead: string; warm: Warm; more?: ReactNode }) {
  const areas = [...new Set(topics.map((t) => t.area))],
    done = views.filter((v) => stageOf([v]) === 'checked').length,
    inner = placeById.get('nucleus')!
  return (
    <div className="page">
      <h1>Explore biology</h1>
      <p className="lead">{lead}</p>
      {areas.map((area) => (
        <section key={area}>
          <h2>{area}</h2>
          <ul className="results places">
            {topics
              .filter((t) => t.area === area)
              .map((t) => (
                <li key={t.id}>
                  <Link href={pathOf.topic(t.id)}>
                    <Mini id={t.views[0]?.id ?? ''} />
                    <span>
                      <b>{t.name}</b>
                      <small>{count(t.views.length, 'idea')}</small>
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
      {more}
      <footer className="fine">
        <p>
          {done
            ? `${done} of ${views.length} ideas are checked by experts.`
            : 'No idea is checked by an expert yet.'}{' '}
          <Link href="/reviewers">How checking works</Link>
        </p>
        <p>
          <a href={REPO}>Code on GitHub</a>
        </p>
        <p>
          Earlier zooms: <Link href="/scene/lung-to-kras-g12c">lung to KRAS G12C</Link>,{' '}
          <Link href="/scene/lymph-node-tcr">lymph node to T cell receptor</Link>
        </p>
      </footer>
      <Steps
        zoom
        on={{ href: pathOf.place(inner.id), does: 'Zoom in', name: inner.name, warm: () => warm(inner.id) }}
      />
    </div>
  )
}

export function TopicPanel({ topic, warm }: { topic: Topic; warm: Warm }) {
  const waiting = topic.ideas.filter((i) => !i.views.length),
    before = topics[topics.indexOf(topic) - 1],
    first = topic.views[0]
  return (
    <div className="page">
      <Back href={pathOf.home} to="All topics" />
      <h1>{topic.name}</h1>
      <p className="sub">{count(topic.views.length, 'idea')}</p>
      <Ideas list={topic.views} warm={warm} />
      {!!waiting.length && (
        <section>
          <h2>Open to draw</h2>
          <p className="fine">
            Know one of these well? Take it, and it goes on the map with your name.{' '}
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>How it works</a>
          </p>
          <ul className="open">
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
      <Steps
        back={before && { href: pathOf.topic(before.id), does: 'Topic before', name: before.name }}
        on={
          first && {
            href: pathOf.view(first),
            does: 'Start',
            name: first.title,
            warm: () => warm(first.place, first.id),
          }
        }
      />
    </div>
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
/** How sure we are, and the way to help. */
function Trust({ targets, check }: { targets: string[]; check(): void }) {
  const done = targets.filter((t) => status.items[t].state === 'checked').length,
    all = done === targets.length
  return (
    <p className="trust">
      <StageIcon stage={all ? 'checked' : 'drawn'} />
      {done === 0
        ? 'Not checked by an expert yet.'
        : all
          ? 'Everything here is checked by experts.'
          : `${done} of ${targets.length} things checked by experts.`}
      {!all && (
        <button className="inline" onClick={check}>
          Help check it
        </button>
      )}
    </p>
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
    <button
      className="share"
      title="Copy the link"
      onClick={() =>
        navigator.clipboard.writeText(location.origin + location.pathname).then(() => setDone(true))
      }
    >
      <ShareIcon />
      <span aria-live="polite">{done ? 'Copied' : 'Share'}</span>
    </button>
  )
}

function ColorLegend({ legend }: { legend: ColorKey }) {
  return (
    <section className="legend" aria-label={legend.title}>
      <h2 className="legend-title">{legend.title}</h2>
      <ul className="legend-list">
        {legend.swatches.map((swatch) => (
          <li key={swatch.name}>
            <i
              className={swatch.tone === 'white' ? 'swatch light' : 'swatch'}
              style={{ background: HUE[swatch.tone] }}
            />
            <span>{swatch.name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function IdeaPanel({
  view,
  active,
  show,
  check,
  warm,
}: {
  view: View
  active?: string
  show(target: string): void
  check(): void
  warm: Warm
}) {
  const topic = topicById.get(view.topic)!,
    [before, next] = [beside(view, -1), beside(view, 1)],
    legend = legendFor(placeById.get(view.place))
  return (
    <div className="page">
      <Back href={pathOf.topic(topic.id)} to={topic.name}>
        <Share />
      </Back>
      <h1>{view.title}</h1>
      <p className="lead">{view.caption}</p>
      {legend && <ColorLegend legend={legend} />}
      {view.board && <Board of={view.board} />}
      <section>
        <h2>Facts</h2>
        <Trust targets={checks.ofView.get(view.id)!.map((c) => c.target)} check={check} />
        <ul className="claims">
          {view.claims.map((c) => {
            const target = `claim:${c.id}`,
              on = active === target
            return (
              <li key={c.id} className={on ? 'on' : undefined}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => show(target)}
                  title="Show it in the picture"
                >
                  <span>{c.text}</span>
                  <span className="cue" aria-hidden="true">
                    <FocusIcon />
                  </span>
                </button>
                <p className="fine">
                  {BASIS[c.basis]}. {c.sources.length > 1 ? 'Sources: ' : 'Source: '}
                  {c.sources.map((s, i) => (
                    <span key={s.type + s.id + s.locator}>
                      {i > 0 && ', '}
                      <a href={sourceUrl(s)} target="_blank" rel="noreferrer" title={s.locator}>
                        {SOURCE_NAME[s.type]}
                        {s.type !== 'openstax' && ` ${s.id}`}
                      </a>
                    </span>
                  ))}
                  {status.items[`claim:${c.id}`].state !== 'unchecked' && (
                    <>
                      . <State target={`claim:${c.id}`} />
                    </>
                  )}
                </p>
              </li>
            )
          })}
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
      <Steps
        back={before && { href: pathOf.view(before), does: 'Idea before', name: before.title }}
        on={
          next && {
            href: pathOf.view(next),
            does:
              next.topic === view.topic
                ? `Next, ${topic.views.indexOf(next) + 1} of ${topic.views.length}`
                : `Next topic: ${lower(topicById.get(next.topic)!.name)}`,
            name: next.title,
            warm: () => warm(next.place, next.id),
          }
        }
      />
    </div>
  )
}

// ---- one place ----------------------------------------------------------------
const lower = (s: string) => s.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())
/** Long lists open when asked. */
const FEW = 6
function Rows({ list, warm }: { list: Place[]; warm: Warm }) {
  const [all, setAll] = useState(list.length <= FEW + 1)
  return (
    <>
      <ul className="results places">
        {(all ? list : list.slice(0, FEW)).map((p) => (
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
      {!all && (
        <button className="inline more-rows" onClick={() => setAll(true)}>
          Show all {list.length}
        </button>
      )}
    </>
  )
}
/** The next stop on the way in. */
export const deeperThan = (p: Place) =>
  p.deeper ? placeById.get(p.deeper) : inside(p.id).find((q) => !q.quiet)

export function PlacePanel({ place, check, warm }: { place: Place; check(): void; warm: Warm }) {
  const ideas = views.filter((v) => v.place === place.id),
    within = inside(place.id),
    // places that sit right there on the map, and things kept on a bench of their own
    [deeper, benches] = [within.filter((p) => !p.quiet), within.filter((p) => p.quiet)],
    next = deeperThan(place),
    parent = place.in ? placeById.get(place.in) : undefined,
    up = parent?.levels.length ? parent : undefined,
    out: Step | undefined = up && {
      href: up.id === 'cell' ? pathOf.home : pathOf.place(up.id),
      does: 'Zoom out',
      name: up.name,
    },
    legend = legendFor(place)
  return (
    <div className="page">
      <Back href={out?.href ?? pathOf.home} to={up?.name ?? 'All topics'}>
        <Share />
      </Back>
      <h1>{place.name}</h1>
      <p className="sub">{across(place)}</p>
      <p className="lead">{place.about}</p>
      {legend && <ColorLegend legend={legend} />}
      {!!deeper.length && (
        <section>
          <h2>Inside</h2>
          <Rows list={deeper} warm={warm} />
        </section>
      )}
      {!!ideas.length && (
        <section>
          <h2>Ideas shown here</h2>
          <Ideas list={ideas} warm={warm} />
        </section>
      )}
      {!!benches.length && (
        <section>
          <h2>Up close</h2>
          <Rows list={benches} warm={warm} />
        </section>
      )}
      <section>
        <h2>Where the shape comes from</h2>
        <Trust targets={[`place:${place.id}`]} check={check} />
        {place.sources.map((s) => (
          <SourceLine key={s.type + s.id + s.locator} source={s} />
        ))}
      </section>
      <Steps
        zoom={!!next}
        back={out}
        on={
          next
            ? { href: pathOf.place(next.id), does: 'Zoom in', name: next.name, warm: () => warm(next.id) }
            : ideas[0] && { href: pathOf.view(ideas[0]), does: 'See an idea', name: ideas[0].title }
        }
      />
    </div>
  )
}
