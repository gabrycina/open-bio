import { useState } from 'react'
import { REPO, type ReadyLesson } from '../content/catalog'
import type { Verdict } from '../content/citations'
import { Link } from './Link'
import { CheckedBy, SourceLink } from './Sources'

const CHOICES: [Verdict, string][] = [
  ['correct', 'Correct'],
  ['wrong', 'Wrong'],
  ['not_my_field', 'Not my field'],
]
const PROMISES = [
  'I judged this myself, not with an AI.',
  'I did not work on this scene, and I have no close tie to the people who did.',
  'My name, role and link may be shown publicly. They also stay in the project history.',
]

/** Lets an expert check a lesson one fact at a time, without using Git. */
export function ReviewPage({ lesson }: { lesson: ReadyLesson }) {
  const { scene, status } = lesson,
    { scales } = scene.citations,
    [picks, setPicks] = useState<Record<string, Verdict>>({}),
    [notes, setNotes] = useState<Record<string, string>>({}),
    [who, setWho] = useState({ name: '', role: '', field: '', link: '' }),
    [agreed, setAgreed] = useState<boolean[]>(PROMISES.map(() => false)),
    done = Object.keys(picks)

  const lines = done.map((t) =>
      [t, picks[t], status.items[t].hash, notes[t]?.replace(/\s+/g, ' ').trim()].filter(Boolean).join(' '),
    ),
    missing = [
      !done.length && 'answer at least one item',
      done.some((t) => picks[t] === 'wrong' && !notes[t]?.trim()) &&
        'say what is wrong where you picked Wrong',
      !(who.name && who.role && who.field && who.link) && 'fill in who you are',
      agreed.includes(false) && 'confirm the three statements',
    ].filter(Boolean),
    text = lines.join('\n'),
    mail = `Scene: ${lesson.slug}\nName: ${who.name}\nRole: ${who.role}\nField: ${who.field}\nPublic link: ${who.link}\n\n${text}`,
    github = `${REPO}/issues/new?${new URLSearchParams({
      template: 'review.yml',
      title: `Review of ${lesson.slug} by ${who.name}`,
      scene: lesson.slug,
      name: who.name,
      role: who.role,
      field: who.field,
      link: who.link,
      result: text,
    })}`,
    [copied, setCopied] = useState(false)

  const item = (target: string, content: React.ReactNode) => (
    <li key={target} className={picks[target]}>
      {content}
      <p className="meta">
        <CheckedBy item={status.items[target]} />
      </p>
      <fieldset>
        <legend className="sr">Your answer</legend>
        {CHOICES.map(([v, label]) => (
          <label key={v}>
            <input
              type="radio"
              name={target}
              checked={picks[target] === v}
              onChange={() => setPicks({ ...picks, [target]: v })}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {picks[target] === 'wrong' && (
        <textarea
          rows={2}
          value={notes[target] ?? ''}
          placeholder="What is wrong? A source helps."
          aria-label="What is wrong"
          onChange={(e) => setNotes({ ...notes, [target]: e.target.value })}
        />
      )}
    </li>
  )

  return (
    <main className="page review">
      <h1>Check “{lesson.title}”</h1>
      <p className="lead">
        For people who know this field. Answer as many items as you like, even just one. No GitHub knowledge
        needed.
      </p>
      <p>
        You can check a fact if you have or are working toward a PhD in the field, have a medical degree (for
        medical facts), or have published on the topic. <Link href="/reviewers">How checking works</Link>
      </p>
      {scales.map((s, i) => (
        <section key={s.id}>
          <h2>
            {s.name} <small>{s.size}</small>
          </h2>
          <ul className="checks">
            {s.claims.map((c) =>
              item(
                `claim:${c.id}`,
                <>
                  <p>{c.text}</p>
                  {c.sources.map((x) => (
                    <p className="where" key={x.type + x.id}>
                      <SourceLink source={x} /> {x.locator}
                    </p>
                  ))}
                </>,
              ),
            )}
            {item(
              `scale:${s.id}`,
              <>
                <p>
                  Does the picture give a fair impression, given what it simplifies?{' '}
                  <Link href={`/scene/${lesson.slug}?at=${i}`}>Open the picture</Link>
                </p>
                <p className="where">Caption: {s.caption}</p>
                {!!s.simplifications.length && (
                  <p className="where">Simplified: {s.simplifications.join('. ')}.</p>
                )}
              </>,
            )}
          </ul>
        </section>
      ))}

      <h2>Who you are</h2>
      <div className="who">
        {(
          [
            ['name', 'Name', 'Your full name'],
            ['role', 'Role', 'For example: PhD student'],
            ['field', 'Field', 'For example: structural biology'],
            ['link', 'Public link', 'ORCID, GitHub or a university page'],
          ] as const
        ).map(([k, label, hint]) => (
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
      <div className="actions">
        {missing.length ? (
          <p>To send your answers: {missing.join(', ')}.</p>
        ) : (
          <>
            <a className="button primary" href={github} target="_blank" rel="noreferrer">
              Send with GitHub
            </a>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(mail)
                setCopied(true)
              }}
            >
              {copied ? 'Copied' : 'Copy to send another way'}
            </button>
          </>
        )}
      </div>
      <p className="fine">
        A maintainer confirms who you are, then your name appears next to each item you checked.
      </p>
    </main>
  )
}
