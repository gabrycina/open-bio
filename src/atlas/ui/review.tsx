// Checking happens inside the picture: every item flies the map to what it is about, so the
// claim, its source and the drawing are in front of the reviewer at the same time.
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Verdict } from '../../content/citations'
import { CheckIcon } from '../../ui/icons'
import { Link } from '../../ui/Link'
import type { Check } from '../content'
import type { Goal, Pin } from '../engine/messages'
import { placeById } from '../places'
import type { Shot, Vec3 } from '../types'
import { views } from '../views'
import { checks, lectures } from './library'
import { SourceLine, State } from './panels'
import { pathOf, type Subject } from './route'

const REPO = 'https://github.com/gabrycina/open-bio',
  KEY = 'open-bio-review'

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
const CHOICES: [Verdict, string][] = [
  ['correct', 'Correct'],
  ['wrong', 'Wrong'],
  ['not_my_field', 'Not my field'],
]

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
  const [sending, setSending] = useState(false),
    { now } = answers,
    count = Object.keys(now).length,
    current = list.find((c) => c.target === active),
    title =
      subject.type === 'view' ? subject.view.title : subject.type === 'place' ? subject.place.name : 'Review'
  // start with the first open question, so the reviewer sees at once how it works
  useEffect(() => {
    if (list.length && !list.some((c) => c.target === active))
      select((list.find((c) => !now[c.target]) ?? list[0]).target)
  }, [list])

  const answer = (c: Check, verdict: Verdict) => {
    answers.set(c, { verdict })
    if (verdict === 'wrong') return // stay: say what is wrong
    const i = list.indexOf(c),
      next = [...list.slice(i + 1), ...list.slice(0, i)].find((x) => !now[x.target])
    if (next) select(next.target)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        !current ||
        sending ||
        (e.target as HTMLElement).matches('input, textarea') ||
        e.metaKey ||
        e.ctrlKey
      )
        return
      const i = ['1', '2', '3'].indexOf(e.key)
      if (i >= 0) answer(current, CHOICES[i][0])
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const to = list[list.indexOf(current) + (e.key === 'ArrowDown' ? 1 : -1)]
        if (to) select(to.target)
      } else return
      e.preventDefault()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  const after = useMemo(() => {
    const open = (id: string) => checks.ofView.get(id)!.some((c) => !now[c.target]),
      from = subject.type === 'view' ? views.indexOf(subject.view) + 1 : 0
    return [...views.slice(from), ...views.slice(0, from)].find(
      (v) => open(v.id) && !(subject.type === 'view' && v === subject.view),
    )
  }, [now, subject])

  if (sending) return <Send answers={answers} back={() => setSending(false)} />
  const left = list.filter((c) => !now[c.target]).length,
    place = placeById.get(here)!,
    subjectPlace =
      subject.type === 'view' ? subject.view.place : subject.type === 'place' ? subject.place.id : '',
    moved =
      here !== subjectPlace && checks.ofPlace.has(here) && !list.some((c) => c.claim?.look?.place === here)
  return (
    <div className="review">
      <div className="review-head">
        <h1>{title}</h1>
        {list.length ? (
          <p>
            {left ? `${list.length - left} of ${list.length} answered here.` : 'Everything here is answered.'}{' '}
            Compare the claim, its source and the picture.
          </p>
        ) : (
          <p>
            For people who know this field. Pick anything, or click a name on the map: the number beside it is
            how many things are left to check there. Even one answer helps.
          </p>
        )}
        {moved && !!list.length && (
          <Link className="moved" href={pathOf.place(here)}>
            You are now at: {place.name}. Check it
          </Link>
        )}
      </div>
      {!list.length && <Everything now={now} />}
      <ol className="checks">
        {list.map((c, i) => (
          <Item
            key={c.target}
            check={c}
            number={i + 1}
            on={c.target === active}
            answer={now[c.target]}
            onSelect={() => select(c.target)}
            onAnswer={(v) => answer(c, v)}
            onNote={(note) => answers.set(c, { note })}
          />
        ))}
      </ol>
      {!!list.length && !left && after && (
        <p>
          <Link className="button" href={pathOf.view(after)}>
            Next: {after.title}
          </Link>
        </p>
      )}
      <footer className="send">
        <p>
          <progress max={checks.all.length} value={count} />
          {count} of {checks.all.length} answered in total
        </p>
        {!!count && (
          <button className="button primary" onClick={() => setSending(true)}>
            Send {count === 1 ? '1 answer' : `${count} answers`}
          </button>
        )}
      </footer>
    </div>
  )
}

function Item({
  check: c,
  number,
  on,
  answer,
  onSelect,
  onAnswer,
  onNote,
}: {
  check: Check
  number: number
  on: boolean
  answer?: Answer
  onSelect(): void
  onAnswer(v: Verdict): void
  onNote(s: string): void
}) {
  const what = c.claim
      ? c.claim.text
      : c.view
        ? `The picture as a whole: is “${c.view.title}” a fair impression?`
        : `The drawing of “${c.place.name}”: is it a fair impression?`,
    [root, setRoot] = useState<HTMLLIElement | null>(null)
  useEffect(() => {
    if (on) root?.scrollIntoView({ block: innerWidth < 760 ? 'start' : 'nearest', behavior: 'smooth' })
  }, [on, root])
  return (
    <li ref={setRoot} className={`${on ? 'on' : ''} ${answer?.verdict ?? ''}`}>
      <button className="what" onClick={onSelect} aria-expanded={on}>
        <i>{answer && answer.verdict === 'correct' ? <CheckIcon /> : number}</i>
        <span>{what}</span>
      </button>
      {on && (
        <div className="how">
          {c.claim ? (
            c.claim.sources.map((s) => <SourceLine key={s.type + s.id + s.locator} source={s} />)
          ) : c.view ? (
            <>
              <p>It says: {c.view.caption}</p>
              <p>It admits: {c.view.simplified.join('. ')}.</p>
            </>
          ) : (
            <>
              <p>It says: {c.place.about}</p>
              {c.place.sources.map((s) => (
                <SourceLine key={s.type + s.id + s.locator} source={s} />
              ))}
            </>
          )}
          <p className="fine">
            <State target={c.target} />
          </p>
          <fieldset>
            <legend className="sr">Your answer</legend>
            {CHOICES.map(([v, label], i) => (
              <button
                key={v}
                className={v}
                aria-pressed={answer?.verdict === v}
                onClick={() => onAnswer(v)}
                title={`Key ${i + 1}`}
              >
                {label}
              </button>
            ))}
          </fieldset>
          {answer?.verdict === 'wrong' && (
            <textarea
              rows={3}
              autoFocus={!answer.note}
              value={answer.note ?? ''}
              placeholder="What is wrong? A source helps."
              aria-label="What is wrong"
              onChange={(e) => onNote(e.target.value)}
            />
          )}
        </div>
      )}
    </li>
  )
}

/** Everything that can be checked, lecture by lecture. */
function Everything({ now }: { now: Record<string, Answer> }) {
  return (
    <>
      {lectures
        .filter((l) => l.views.length)
        .map((l) => (
          <section key={l.number}>
            <h2>{l.topic}</h2>
            <ul className="todo">
              {l.views.map((v) => {
                const all = checks.ofView.get(v.id)!,
                  left = all.filter((c) => !now[c.target]).length
                return (
                  <li key={v.id}>
                    <Link href={pathOf.view(v)}>
                      {v.title}
                      <small>{left ? `${left} to check` : 'Done'}</small>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
    </>
  )
}

const PROMISES = [
  'I judged this myself, not with an AI.',
  'I did not work on these pictures, and I have no close tie to the people who did.',
  'My name, role and link may be shown publicly. They also stay in the project history.',
]
const FIELDS = [
  ['name', 'Name', 'Your full name'],
  ['role', 'Role', 'For example: PhD student'],
  ['field', 'Field', 'For example: structural biology'],
  ['link', 'Public link', 'ORCID, GitHub or a university page'],
] as const

function Send({ answers, back }: { answers: Answers; back(): void }) {
  const { now, who, setWho } = answers,
    [agreed, setAgreed] = useState(PROMISES.map(() => false)),
    [copied, setCopied] = useState(false),
    list = Object.entries(now),
    unexplained = list.filter(([, a]) => a.verdict === 'wrong' && !a.note?.trim()),
    missing = [
      unexplained.length && 'say what is wrong where you picked Wrong',
      FIELDS.some(([k]) => !who[k].trim()) && 'fill in who you are',
      agreed.includes(false) && 'confirm the three statements',
    ].filter(Boolean),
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
    <div className="review">
      <p className="up">
        <button onClick={back}>Back to the questions</button>
      </p>
      <h1>Send {list.length === 1 ? '1 answer' : `${list.length} answers`}</h1>
      <p>
        You can check things if you have or are working toward a PhD in the field, have a medical degree, or
        have published on the topic.
      </p>
      <div className="who">
        {FIELDS.map(([k, label, hint]) => (
          <label key={k}>
            {label}
            <input
              value={who[k]}
              placeholder={hint}
              onChange={(e) => setWho({ ...who, [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {PROMISES.map((p, i) => (
        <label className="promise" key={p}>
          <input
            type="checkbox"
            checked={agreed[i]}
            onChange={() => setAgreed(agreed.map((a, k) => (k === i ? !a : a)))}
          />
          {p}
        </label>
      ))}
      {missing.length ? (
        <p className="fine">To send: {missing.join(', ')}.</p>
      ) : (
        <div className="actions">
          <a
            className="button primary"
            target="_blank"
            rel="noreferrer"
            href={long ? url('Paste your answers here: they are on your clipboard.') : url(lines)}
            onClick={() => long && copy(lines)}
          >
            Send with GitHub
          </a>
          <button className="button" onClick={() => copy(mail)}>
            {copied ? 'Copied' : 'Copy to send another way'}
          </button>
        </div>
      )}
      <p className="fine">
        A maintainer confirms who you are, then your name appears next to each thing you checked. Your answers
        stay in this browser until you clear them.
      </p>
    </div>
  )
}
