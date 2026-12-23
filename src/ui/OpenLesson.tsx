import { useEffect, useState } from 'react'
import { issueUrl, promptFor, type WaitingLesson } from '../content/catalog'
import { rulerPosition } from '../engine/units'

interface Concept {
  text: string
  at: string
  scenes: string[]
}
interface Lecture {
  lecture: number
  topic: string
  url: string
  concepts: Concept[]
}

/** A lesson nobody has built yet: what it will show, and everything needed to build it. */
export function OpenLessonPage({ lesson }: { lesson: WaitingLesson }) {
  const { open } = lesson,
    [prompt, setPrompt] = useState(''),
    [lectures, setLectures] = useState<Lecture[]>([]),
    [copied, setCopied] = useState(false)
  useEffect(() => {
    let live = true
    setCopied(false)
    void promptFor(open.slug).then((p) => live && setPrompt(p))
    void import('../../curriculum/mit-7016-map.json').then(
      ({ default: map }) =>
        live &&
        setLectures(
          (map.lectures as Lecture[]).filter((l) => l.concepts.some((c) => c.scenes.includes(open.slug))),
        ),
    )
    return () => {
      live = false
    }
  }, [open.slug])
  const copy = async () => {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2400)
  }
  const first = rulerPosition(open.scales[0].sizeMeters),
    span = rulerPosition(open.scales.at(-1)!.sizeMeters) - first
  return (
    <main className="page open-lesson">
      <h1>{lesson.title}</h1>
      <p className="lead">{lesson.summary}</p>
      <p>
        Nobody has built this lesson yet. The prompt is written and the structures are checked, so you can
        start now.
      </p>
      <div className="actions">
        <a className="button primary" href={issueUrl(open)}>
          Claim on GitHub
        </a>
        <button onClick={copy} disabled={!prompt}>
          {copied ? 'Prompt copied' : 'Copy the prompt'}
        </button>
      </div>

      <h2>The zoom</h2>
      <ol className="planned">
        {open.scales.map((s) => (
          <li
            key={s.name}
            style={{ '--at': (rulerPosition(s.sizeMeters) - first) / span } as React.CSSProperties}
          >
            <strong>{s.name}</strong>
            <small>{s.size}</small>
          </li>
        ))}
      </ol>

      <h2>Measured structures to use</h2>
      <ul className="inline">
        {open.structures.map((p) => (
          <li key={p}>
            <a href={`https://www.rcsb.org/structure/${p}`}>PDB {p}</a>
          </li>
        ))}
      </ul>

      {!!lectures.length && (
        <>
          <h2>What it must teach</h2>
          <ul className="teach">
            {lectures.flatMap((l) =>
              l.concepts
                .filter((c) => c.scenes.includes(open.slug))
                .map((c) => (
                  <li key={c.text}>
                    {c.text}
                    <a href={l.url}>
                      MIT 7.016 lecture {l.lecture}, {c.at}
                    </a>
                  </li>
                )),
            )}
          </ul>
        </>
      )}

      <h2>The prompt</h2>
      <p>Give this to a strong coding agent in a copy of the repository.</p>
      <pre tabIndex={0}>{prompt}</pre>
    </main>
  )
}
