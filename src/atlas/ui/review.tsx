// Checking happens inside the picture: every item flies the map to what it is about, so the
// claim, its source and the drawing are in front of the reviewer at the same time.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Verdict } from '../../content/citations'
import {
  BackIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  LinkIcon,
  ListIcon,
  MinusIcon,
  PersonIcon,
  PinIcon,
  ReviewIcon,
} from '../../ui/icons'
import { Link } from '../../ui/Link'
import { go } from '../../ui/router'
import type { Check } from '../content'
import type { Goal, Pin } from '../engine/messages'
import { placeById } from '../places'
import type { Shot, Vec3 } from '../types'
import { views } from '../views'
import { checks, REPO, status, topics, visible } from './library'
import { Mini, SourceLine, State } from './panels'
import { pathOf, type Subject } from './route'
import { openStar } from './StarCard'

const KEY = 'open-bio-review'

export interface Answer {
  verdict: Verdict
  hash: string
  note?: string
}
export interface Answers {
  /** answers to the versions shown now */
  now: Record<string, Answer>
  set(c: Check, a: Partial<Answer> | null): void
  who: Who
  setWho(w: Who): void
}
interface Who {
  name: string
  role: string
  field: string
  link: string
}
const hashes = new Map(checks.all.map((c) => [c.target, c.hash]))

/** Kept in this browser, so a reviewer can stop and come back. */
export function useAnswers(): Answers {
  const [saved, save] = useState<{ answers: Record<string, Answer>; who: Who }>(() => {
    const empty = { answers: {}, who: { name: '', role: '', field: '', link: '' } }
    try {
      return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return empty
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved))
    } catch {
      // private windows may refuse; the answers still live until the page closes
    }
  }, [saved])
  // an answer to an older wording or drawing no longer counts
  const now = useMemo(
    () => Object.fromEntries(Object.entries(saved.answers).filter(([t, a]) => hashes.get(t) === a.hash)),
    [saved.answers],
  )
  const set = useCallback<Answers['set']>(
    (c, a) =>
      save((s) => {
        const answers = { ...s.answers }
        if (a) answers[c.target] = { ...answers[c.target], ...a, hash: c.hash } as Answer
        else delete answers[c.target]
        return { ...s, answers }
      }),
    [],
  )
  return { now, set, who: saved.who, setWho: (who) => save((s) => ({ ...s, who })) }
}

// ---- where to look --------------------------------------------------------------
export function checksHere(s: Subject): Check[] {
  if (s.type === 'view') return checks.ofView.get(s.view.id)!
  if (s.type === 'place')
    return [
      checks.ofPlace.get(s.place.id)!,
      ...views.filter((v) => v.place === s.place.id).flatMap((v) => checks.ofView.get(v.id)!),
    ]
  return []
}
export function goalOfCheck({ view, claim, place }: Check): Goal {
  if (!view) return { place: place.id }
  const { place: other, story, mark: _, ...look } = claim?.look ?? {},
    shot: Shot = { ...(other ? {} : view.shot), ...look }
  return other
    ? { place: other, shot, story }
    : { place: view.place, view: view.id, shot, ...(story !== undefined && { story }) }
}
export function pinsOf(list: Check[], active?: string): Pin[] {
  return list.flatMap((c, i) => {
    const look = c.claim?.look,
      at: Vec3 | undefined =
        look?.mark ?? (c.target === active && c.claim ? (look?.at ?? c.view?.shot?.at) : undefined)
    return at
      ? [{ id: c.target, place: look?.place ?? c.place.id, at, text: String(i + 1), on: c.target === active }]
      : []
  })
}

// ---- the panel ------------------------------------------------------------------
const INTRO = 'open-bio-review-intro',
  CHOICES: [Verdict, string][] = [
    ['correct', 'Correct'],
    ['wrong', 'Wrong'],
    ['not_my_field', 'Not my field'],
  ],
  WORD = Object.fromEntries(CHOICES) as Record<Verdict, string>,
  /** The usual ways to be wrong. The one picked opens the note, and more can follow it. */
  REASONS = {
    claim: [
      'The source does not say this',
      'A number or size is wrong',
      'The field has moved on',
      'The picture does not show this',
    ],
    picture: [
      'A shape or position is wrong',
      'A size is wrong',
      'The text misleads',
      'Something important is missing',
    ],
  }
const nameOf = (c: Check) =>
  c.claim ? c.claim.text : c.view ? 'The picture as a whole' : `The drawing of “${c.place.name}”`
const many = (n: number) => (n === 1 ? '1 answer' : `${n} answers`)
const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && el.matches('input:not([type=checkbox]), textarea')

/** intro, one question at a time, what was said here, the list of everything, and sending */
type Step = 'intro' | 'ask' | 'here' | 'all' | 'send' | 'sent'

export function ReviewPanel({
  subject,
  list,
  active,
  here,
  answers,
  select,
}: {
  subject: Subject
  list: Check[]
  active?: string
  here: string
  answers: Answers
  select(target: string): void
}) {
  const { now } = answers,
    count = Object.keys(now).length,
    resume = (): Step => (!list.length ? 'all' : list.some((c) => !now[c.target]) ? 'ask' : 'here'),
    [step, setStep] = useState<Step>(() => (count || localStorage.getItem(INTRO) ? resume() : 'intro')),
    [pasted, setPasted] = useState(false),
    current = list.find((c) => c.target === active),
    // the question this panel picked itself; any other one comes from a pin on the map
    own = useRef(active),
    // on the way here the map passes other places: that is not somebody walking off
    arrived = useRef(false),
    pick = (c: Check) => {
      own.current = c.target
      select(c.target)
    }
  useEffect(() => {
    if (list.length && !current) pick(list.find((c) => !now[c.target]) ?? list[0])
  }, [list])
  useEffect(() => {
    if (!active || own.current === active) return
    own.current = active
    setStep('ask')
  }, [active])

  /** the next idea or place with something left to check */
  const next = useMemo(() => {
    const open = (all: Check[]) => all.some((c) => !now[c.target]),
      at = subject.type === 'view' ? views.indexOf(subject.view) : -1,
      view = [...views.slice(at + 1), ...views.slice(0, Math.max(0, at))].find((v) =>
        open(checks.ofView.get(v.id)!),
      ),
      place = visible.find(
        (p) => !(subject.type === 'place' && p === subject.place) && open([checks.ofPlace.get(p.id)!]),
      )
    return view
      ? { name: view.title, href: pathOf.view(view) }
      : place && { name: place.name, href: pathOf.place(place.id) }
  }, [now, subject])

  const ask = (c: Check) => {
      pick(c)
      setStep('ask')
    },
    start = () => {
      localStorage.setItem(INTRO, 'seen')
      if (list.length) setStep(resume())
      else if (next) go(next.href)
      else setStep('all')
    },
    onward = (c: Check) => {
      const i = list.indexOf(c),
        open = [...list.slice(i + 1), ...list.slice(0, i)].find((x) => !now[x.target])
      if (open) pick(open)
      else setStep('here')
    },
    answer = (c: Check, verdict: Verdict) => {
      answers.set(c, { verdict })
      if (verdict !== 'wrong') onward(c) // a wrong one stays: say what is wrong
    }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (isTyping(t) || e.metaKey || e.ctrlKey || e.altKey) return
      const enter = e.key === 'Enter' && !t.matches('a, button, input')
      if (step === 'here' && enter && next) go(next.href)
      else if (step === 'intro' && enter) start()
      else if (step === 'ask' && current) {
        const n = Number(e.key),
          wrong = now[current.target]?.verdict === 'wrong',
          to = { ArrowDown: 1, ArrowUp: -1 }[e.key]
        if (to) {
          const c = list[list.indexOf(current) + to]
          if (c) pick(c)
        } else if (wrong && enter) onward(current)
        else if (wrong && n >= 1 && n <= 4) {
          const note = noteOf(current, now[current.target].note)
          answers.set(current, { note: note.join(note.reasons[n - 1], note.more) })
        } else if (!wrong && n >= 1 && n <= 3) answer(current, CHOICES[n - 1][0])
        else return
      } else return
      e.preventDefault()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  if (step === 'intro') return <Intro start={start} />
  if (step === 'send')
    return (
      <Send
        answers={answers}
        back={() => setStep(list.length ? resume() : 'all')}
        sent={(pasted) => {
          setPasted(pasted)
          setStep('sent')
        }}
      />
    )
  if (step === 'sent')
    return (
      <Sent
        pasted={pasted}
        next={next}
        back={() => setStep('send')}
        more={() => setStep(resume())}
        left={resume() === 'ask'}
      />
    )
  const send = !!count && (
    <button className="button wide" onClick={() => setStep('send')}>
      Send {many(count)}
    </button>
  )
  if (step === 'all' || !current)
    return (
      <Everything
        now={now}
        subject={subject}
        begin={
          resume() === 'ask'
            ? { name: titleOf(subject), run: () => setStep('ask') }
            : next && { name: next.name, run: () => go(next.href) }
        }
        open={() => setStep(resume())}
        how={() => setStep('intro')}
        send={send}
      />
    )

  const i = list.indexOf(current),
    subjectPlace =
      subject.type === 'view' ? subject.view.place : subject.type === 'place' ? subject.place.id : '',
    away = here !== subjectPlace && !list.some((c) => c.claim?.look?.place === here)
  if (!away) arrived.current = true
  const moved = away && arrived.current && checks.ofPlace.has(here)
  return (
    <div className="review">
      <Bar
        back={() => (step === 'here' ? ask(list[list.length - 1]) : i ? pick(list[i - 1]) : setStep('all'))}
        all={() => setStep('all')}
      >
        {step === 'here' ? `All ${list.length} answered` : `Question ${i + 1} of ${list.length}`}
      </Bar>
      <div className="dots" aria-hidden="true">
        {list.map((c) => (
          <i
            key={c.target}
            className={now[c.target] ? 'done' : step === 'ask' && c === current ? 'on' : undefined}
          />
        ))}
      </div>
      {step === 'here' ? (
        <>
          <Title key="here">That is everything here</Title>
          <p className="soft">Thank you. Press an answer to change it.</p>
          <ul className="said">
            {list.map((c) => (
              <li key={c.target}>
                <button onClick={() => ask(c)}>
                  <Mark verdict={now[c.target]?.verdict} />
                  <span>
                    {nameOf(c)}
                    <small>{now[c.target] ? WORD[now[c.target].verdict] : 'No answer yet'}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <footer className="foot">
            {next && (
              <Link className="button primary wide" href={next.href}>
                <span>Next: {next.name}</span>
              </Link>
            )}
            {send}
          </footer>
        </>
      ) : (
        <Question
          key={current.target}
          check={current}
          title={titleOf(subject)}
          answer={now[current.target]}
          onAnswer={(v) => answer(current, v)}
          onNote={(note) => answers.set(current, { note })}
          onUndo={() => answers.set(current, null)}
          onNext={() => onward(current)}
          last={list.every((c) => c === current || now[c.target])}
        >
          {moved && (
            <Link className="moved" href={pathOf.place(here)}>
              You moved to: {placeById.get(here)!.name}. Check it instead
            </Link>
          )}
        </Question>
      )}
    </div>
  )
}
const titleOf = (s: Subject) => (s.type === 'view' ? s.view.title : s.type === 'place' ? s.place.name : '')

/** The heading of each step. It takes the focus, so a screen reader reads what is new and the
 *  keys keep working. */
function Title({ children, id }: { children: ReactNode; id?: string }) {
  const el = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const focus = () => !isTyping(document.activeElement) && el.current?.focus({ preventScroll: true })
    focus()
    el.current?.closest('.body')?.scrollTo(0, 0)
    // a panel that is still sliding in cannot take the focus yet
    if (document.activeElement === el.current) return
    const later = setTimeout(focus, 60)
    return () => clearTimeout(later)
  }, [])
  return (
    <h1 ref={el} id={id} tabIndex={-1}>
      {children}
    </h1>
  )
}

function Bar({ back, all, children }: { back(): void; all?(): void; children?: ReactNode }) {
  return (
    <div className="review-bar">
      <button className="quiet" onClick={back} aria-label="Back">
        <BackIcon />
      </button>
      <p id="review-at">{children}</p>
      {all ? (
        <button className="quiet" onClick={all} aria-label="Show everything to check" title="Everything">
          <ListIcon />
        </button>
      ) : (
        <span />
      )}
    </div>
  )
}
const Mark = ({ verdict }: { verdict?: Verdict }) => (
  <i className={`said-mark ${verdict ?? ''}`} aria-hidden="true">
    {verdict === 'correct' ? (
      <CheckIcon />
    ) : verdict === 'wrong' ? (
      <CloseIcon />
    ) : verdict ? (
      <MinusIcon />
    ) : null}
  </i>
)

// ---- the first time -------------------------------------------------------------
function Intro({ start }: { start(): void }) {
  return (
    <div className="review tall">
      <i className="mark">
        <ReviewIcon />
      </i>
      <Title>Help check the map</Title>
      <Rows
        list={[
          [
            <PinIcon />,
            'One question at a time',
            'The map flies to the spot. You compare the claim, its source and the picture.',
          ],
          [
            <ClockIcon />,
            'A few minutes',
            'Each idea has only a few questions. Stop any time: your answers stay in this browser.',
          ],
          [
            <PersonIcon />,
            'Your name beside it',
            'Once we know who you are, your name appears next to everything you checked.',
          ],
        ]}
      />
      <footer className="foot">
        <p className="fine">
          For people with a PhD in the field or working toward one, medical doctors, and authors of published
          work on the topic.
        </p>
        <button className="button primary wide" onClick={start}>
          Continue
        </button>
        <WayOut />
      </footer>
    </div>
  )
}
function Rows({ list }: { list: [icon: ReactNode, name: string, text: string][] }) {
  return (
    <ul className="rows">
      {list.map(([icon, name, text]) => (
        <li key={name}>
          <i>{icon}</i>
          <div>
            <b>{name}</b>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
/** Most visitors are not experts, and there is something for them to do too. */
const WayOut = () => (
  <p className="out">
    Not an expert? {/* a plain link: a fresh page leaves the review behind */}
    <a href="/topics">Draw an idea</a> or{' '}
    <button onClick={openStar} aria-haspopup="dialog">
      star the project
    </button>
  </p>
)

// ---- one question ---------------------------------------------------------------
/** A note is one line of text: a usual reason if one was picked, then whatever was typed. */
function noteOf(c: Check, note = '') {
  const reasons = c.claim ? REASONS.claim : REASONS.picture,
    reason = reasons.find((r) => note.startsWith(r + '.'))
  return {
    reasons,
    reason,
    more: reason ? note.slice(reason.length + 1).trimStart() : note,
    join: (r: string | undefined, more: string) => [r && r + '.', more.trimStart()].filter(Boolean).join(' '),
  }
}

function Question({
  check: c,
  title,
  answer,
  onAnswer,
  onNote,
  onUndo,
  onNext,
  last,
  children,
}: {
  check: Check
  title: string
  answer?: Answer
  onAnswer(v: Verdict): void
  onNote(s: string): void
  onUndo(): void
  onNext(): void
  last: boolean
  children: ReactNode
}) {
  const note = noteOf(c, answer?.note)
  if (answer?.verdict === 'wrong')
    return (
      <div className="card explain" key="why">
        <Title>What is wrong?</Title>
        <p className="soft claim">{nameOf(c)}</p>
        <ul className="reasons" aria-label="Usual reasons">
          {note.reasons.map((r, i) => (
            <li key={r}>
              <button
                aria-pressed={r === note.reason}
                aria-keyshortcuts={String(i + 1)}
                onClick={() => onNote(note.join(r === note.reason ? undefined : r, note.more))}
              >
                {r}
                {r === note.reason ? <CheckIcon /> : <kbd aria-hidden="true">{i + 1}</kbd>}
              </button>
            </li>
          ))}
        </ul>
        <label className="more">
          Tell us more
          <textarea
            rows={3}
            value={note.more}
            placeholder="What would be right? A source helps."
            onChange={(e) => onNote(note.join(note.reason, e.target.value))}
          />
        </label>
        <footer className="foot pair">
          <button className="button wide" onClick={onUndo}>
            Change answer
          </button>
          <button className={`button wide${answer.note ? ' primary' : ''}`} onClick={onNext}>
            {!answer.note ? 'Explain later' : last ? 'Finish' : 'Next'}
          </button>
        </footer>
      </div>
    )
  return (
    <>
      <div className="card" key="ask">
        <p className="about">
          <Mini id={c.view?.id ?? c.place.id} />
          {c.view?.title ?? title}
        </p>
        <Title>{nameOf(c)}</Title>
        {c.claim ? (
          c.claim.sources.map((s) => <SourceLine key={s.type + s.id + s.locator} source={s} />)
        ) : c.view ? (
          <>
            <p>{c.view.caption}</p>
            <h2>What it simplifies</h2>
            <ul className="plain">
              {c.view.simplified.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p>{c.place.about}</p>
            {c.place.sources.map((s) => (
              <SourceLine key={s.type + s.id + s.locator} source={s} />
            ))}
          </>
        )}
        {status.items[c.target].state !== 'unchecked' && (
          <p className="fine">
            <State target={c.target} />
          </p>
        )}
      </div>
      <footer className="foot">
        {children}
        <fieldset className="answers" aria-describedby="review-at">
          <legend>{c.claim ? 'Is this right?' : 'Is this a fair picture?'}</legend>
          {CHOICES.map(([v, label], i) => (
            <button
              key={v}
              className="button wide"
              aria-pressed={answer?.verdict === v}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => onAnswer(v)}
            >
              {label}
              <kbd aria-hidden="true">{i + 1}</kbd>
            </button>
          ))}
        </fieldset>
      </footer>
    </>
  )
}

// ---- everything -----------------------------------------------------------------
/** Everything that can be checked, topic by topic, then the places. */
function Everything({
  now,
  subject,
  begin,
  open,
  how,
  send,
}: {
  now: Record<string, Answer>
  subject: Subject
  begin?: { name: string; run(): void }
  open(): void
  how(): void
  send: ReactNode
}) {
  const count = Object.keys(now).length,
    row = (name: string, href: string, all: Check[], on: boolean) => {
      const left = all.filter((c) => !now[c.target]).length
      return (
        <li key={href}>
          <Link href={href} aria-current={on || undefined} onClick={() => on && open()}>
            {name}
            <small>{left ? `${left} to check` : 'Done'}</small>
          </Link>
        </li>
      )
    }
  return (
    <div className="review tall">
      <Title>Check the map</Title>
      <p className="soft">
        {count} of {checks.all.length} answered.{' '}
        <button className="inline" onClick={how}>
          How it works
        </button>
      </p>
      <progress max={checks.all.length} value={count} aria-label="Answered in total" />
      {begin && (
        <button className="button primary wide" onClick={begin.run}>
          <span>
            {count ? 'Continue' : 'Start'}: {begin.name}
          </span>
        </button>
      )}
      {topics
        .filter((t) => t.views.length)
        .map((t) => (
          <section key={t.id}>
            <h2>{t.name}</h2>
            <ul className="todo">
              {t.views.map((v) =>
                row(
                  v.title,
                  pathOf.view(v),
                  checks.ofView.get(v.id)!,
                  subject.type === 'view' && subject.view === v,
                ),
              )}
            </ul>
          </section>
        ))}
      <section>
        <h2>Drawings of places</h2>
        <ul className="todo">
          {visible.map((p) =>
            row(
              p.name,
              pathOf.place(p.id),
              [checks.ofPlace.get(p.id)!],
              subject.type === 'place' && subject.place === p,
            ),
          )}
        </ul>
      </section>
      <WayOut />
      {send && <footer className="foot">{send}</footer>}
    </div>
  )
}

// ---- sending --------------------------------------------------------------------
const PROMISES = [
  'I judged this myself, not with an AI.',
  'I did not work on these pictures, and I have no close tie to the people who did.',
  'My name, role and link may be shown publicly. They also stay in the project history.',
]
const FIELDS = [
  ['name', 'Name', 'Your full name', 'name'],
  ['role', 'Role', 'For example: PhD student', 'organization-title'],
  ['field', 'Field', 'For example: structural biology', 'off'],
  ['link', 'Public link', 'ORCID, GitHub or a university page', 'url'],
] as const
const byTarget = new Map(checks.all.map((c) => [c.target, c]))

function Send({ answers, back, sent }: { answers: Answers; back(): void; sent(pasted: boolean): void }) {
  const { now, who, setWho, set } = answers,
    [agreed, setAgreed] = useState(PROMISES.map(() => false)),
    [copied, setCopied] = useState(false),
    list = Object.entries(now),
    // decided once, so that a box does not vanish at the first letter
    [silent] = useState(() =>
      list.filter(([, a]) => a.verdict === 'wrong' && !a.note?.trim()).map(([t]) => t),
    ),
    ready =
      silent.every((t) => now[t]?.note?.trim()) &&
      FIELDS.every(([k]) => who[k].trim()) &&
      !agreed.includes(false),
    lines = list
      .map(([t, a]) =>
        [t, a.verdict, a.hash, a.verdict === 'wrong' && a.note?.replace(/\s+/g, ' ').trim()]
          .filter(Boolean)
          .join(' '),
      )
      .join('\n'),
    mail = `Scene: atlas\nName: ${who.name}\nRole: ${who.role}\nField: ${who.field}\nPublic link: ${who.link}\n\n${lines}`,
    url = (result: string) =>
      `${REPO}/issues/new?${new URLSearchParams({
        template: 'review.yml',
        title: `Review by ${who.name}`,
        scene: 'atlas',
        ...who,
        result,
      })}`,
    // GitHub refuses very long addresses, so a long review travels through the clipboard
    long = url(lines).length > 7500
  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }
  return (
    // the browser itself points at whatever is still missing
    <form className="review tall" onSubmit={(e) => e.preventDefault()}>
      <Bar back={back}>Last step</Bar>
      <Title>Send {many(list.length)}</Title>
      <ul className="sum">
        {CHOICES.map(([v, label]) => (
          <li key={v}>
            <Mark verdict={v} />
            {label}
            <b>{list.filter(([, a]) => a.verdict === v).length}</b>
          </li>
        ))}
      </ul>
      {!!silent.length && (
        <section>
          <h2>What is wrong here?</h2>
          {silent.map((t) => (
            <label className="more" key={t}>
              {byTarget.get(t)!.claim
                ? nameOf(byTarget.get(t)!)
                : `${nameOf(byTarget.get(t)!)}: ${byTarget.get(t)!.view?.title ?? byTarget.get(t)!.place.name}`}
              <textarea
                rows={2}
                required
                value={now[t]?.note ?? ''}
                placeholder="What would be right? A source helps."
                onChange={(e) => set(byTarget.get(t)!, { note: e.target.value.trimStart() })}
              />
            </label>
          ))}
        </section>
      )}
      <section>
        <h2>Who you are</h2>
        <div className="who">
          {FIELDS.map(([k, label, hint, auto]) => (
            <label key={k}>
              {label}
              <input
                required
                value={who[k]}
                placeholder={hint}
                autoComplete={auto}
                onChange={(e) => setWho({ ...who, [k]: e.target.value.trimStart() })}
              />
            </label>
          ))}
        </div>
      </section>
      <section>
        <h2>Three promises</h2>
        {PROMISES.map((p, i) => (
          <label className="promise" key={p}>
            <input
              type="checkbox"
              required
              checked={agreed[i]}
              onChange={() => setAgreed(agreed.map((a, k) => (k === i ? !a : a)))}
            />
            {p}
          </label>
        ))}
      </section>
      <footer className="foot">
        {ready ? (
          <a
            className="button primary wide"
            target="_blank"
            rel="noreferrer"
            href={long ? url('Paste your answers here: they are on your clipboard.') : url(lines)}
            onClick={() => {
              if (long) copy(lines)
              sent(long)
            }}
          >
            Send with GitHub
          </a>
        ) : (
          <button className="button primary wide">Send with GitHub</button>
        )}
        <button className="button wide" onClick={() => ready && copy(mail)}>
          <span aria-live="polite">{copied ? 'Copied' : 'Copy to send another way'}</span>
        </button>
      </footer>
    </form>
  )
}

function Sent({
  pasted,
  next,
  left,
  back,
  more,
}: {
  /** the answers were too long for the address, and wait on the clipboard */
  pasted: boolean
  next?: { name: string; href: string }
  /** something is still open right here */
  left: boolean
  back(): void
  more(): void
}) {
  return (
    <div className="review tall">
      <Bar back={back} />
      <i className="mark">
        <CheckIcon />
      </i>
      <Title>One last press on GitHub</Title>
      <Rows
        list={[
          [
            <LinkIcon />,
            'Submit the form',
            pasted
              ? 'GitHub opened in a new tab. Your answers are on the clipboard: paste them into the last box, then submit.'
              : 'GitHub opened in a new tab with everything filled in. Submit it there to finish.',
          ],
          [
            <PersonIcon />,
            'We confirm who you are',
            'A maintainer looks at your public link. Nothing is shown before that.',
          ],
          [
            <ReviewIcon />,
            'Your name goes on the map',
            'It appears next to each thing you checked. Thank you.',
          ],
        ]}
      />
      <footer className="foot">
        {left ? (
          <button className="button primary wide" onClick={more}>
            Keep checking
          </button>
        ) : (
          next && (
            <Link className="button primary wide" href={next.href}>
              Keep checking
            </Link>
          )
        )}
        <p className="out">
          Want to help more?{' '}
          <button onClick={openStar} aria-haspopup="dialog">
            Star the project
          </button>
        </p>
      </footer>
    </div>
  )
}
