import { chapters, lessonBySlug, lessons, readyLessons, type ReadyLesson } from '../content/catalog'
import { rulerPosition } from '../engine/units'
import { Badge } from './Badge'
import { Link } from './Link'

const stills = import.meta.glob<string>('./hero/*.webp', { eager: true, query: '?url', import: 'default' })
const LANDMARKS: [string, number][] = [
  ['1 m', 1],
  ['1 cm', 1e-2],
  ['100 µm', 1e-4],
  ['1 µm', 1e-6],
  ['10 nm', 1e-8],
  ['1 Å', 1e-10],
]

export function Home() {
  const hero = lessonBySlug.get('lung-to-kras-g12c') as ReadyLesson,
    { scales } = hero.scene.citations,
    a = rulerPosition(scales[0].sizeMeters),
    span = rulerPosition(scales.at(-1)!.sizeMeters) - a
  return (
    <main className="home">
      <section className="hero">
        <h1>Biology, from organs down to atoms</h1>
        <p>
          Every lesson is one unbroken zoom in 3D. You start at something you can see, and fall until you
          reach the molecule that explains it.
        </p>
        <div className="actions">
          <Link className="button primary" href={`/scene/${hero.slug}`}>
            Start with a lung
          </Link>
          <a className="button" href="#lessons">
            See all lessons
          </a>
        </div>
        <ol className="unrolled" aria-label={hero.title}>
          {scales.map((s, i) => (
            <li
              key={s.id}
              style={{ '--at': (rulerPosition(s.sizeMeters) - a) / span } as React.CSSProperties}
            >
              <Link href={`/scene/${hero.slug}?at=${i}`}>
                <img src={stills[`./hero/${s.id}.webp`]} alt="" width="360" height="360" />
                <strong>{s.name}</strong>
                <small>{s.size}</small>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="ready" aria-label="Ready to explore">
        {readyLessons.map((l) => (
          <Link key={l.slug} href={`/scene/${l.slug}`}>
            {l.poster && <img src={l.poster} alt="" loading="lazy" width="1600" height="900" />}
            <h2>{l.title}</h2>
            <p>{l.summary}</p>
            <Badge status={l.status} />
          </Link>
        ))}
      </section>

      <section className="atlas" id="lessons">
        <h2>The whole course, by size</h2>
        <p>
          Each bar shows how far a lesson zooms. {readyLessons.length} are ready.{' '}
          {lessons.length - readyLessons.length} have a prompt and wait for someone to build them.
        </p>
        <div className="axis" aria-hidden="true">
          <div>
            {LANDMARKS.map(([name, m]) => (
              <span key={name} style={{ left: `${rulerPosition(m) * 100}%` }}>
                {name}
              </span>
            ))}
          </div>
        </div>
        {chapters.map((c) => (
          <div className="chapter" key={c.id}>
            <h3>
              {c.title}
              <small>{c.question}</small>
            </h3>
            {c.lessons.map((l) => {
              const [from, to] = l.range.map(rulerPosition)
              return (
                <Link key={l.slug} href={`/scene/${l.slug}`} className={l.ready ? 'ready' : 'waiting'}>
                  <span className="name">{l.title}</span>
                  <span className="bar">
                    <i style={{ left: `${from * 100}%`, right: `${(1 - to) * 100}%` }} />
                  </span>
                </Link>
              )
            })}
          </div>
        ))}
      </section>
      <footer className="foot">
        <p>
          Open Bio is free and open source under the MIT license. It follows the topics of a university
          introductory course, in our own words, and is not affiliated with any university.
        </p>
        <Link href="/reviewers">How lessons get checked</Link>
        <Link href="/contribute">Contribute a scene</Link>
      </footer>
    </main>
  )
}
