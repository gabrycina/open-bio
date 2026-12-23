import { REPO, reviewers, type ReadyLesson } from '../content/catalog'
import { SOURCE_NAME, sourceUrl, type Claim, type ItemStatus, type Source } from '../content/citations'
import { CheckIcon, CloseIcon } from './icons'
import { Link } from './Link'

const BASIS = { measured: 'Measured', modelled: 'Modelled from data', illustrated: 'Illustration' }

export function SourceLink({ source }: { source: Source }) {
  return (
    <a href={sourceUrl(source)} target="_blank" rel="noreferrer" title={source.locator}>
      {SOURCE_NAME[source.type]}
      {source.type !== 'openstax' && ` ${source.id}`}
    </a>
  )
}

export function CheckedBy({ item }: { item: ItemStatus }) {
  if (item.state === 'unchecked') return <span className="state">Not checked yet</span>
  const { reviewer, date, note } = item.by[0],
    who = reviewers[reviewer]
  return (
    <span className={`state ${item.state}`}>
      {item.state === 'checked' && <CheckIcon />}
      {
        { checked: 'Checked by', changed: 'Edited since it was checked by', disputed: 'Disputed by' }[
          item.state
        ]
      }{' '}
      <Link href="/reviewers">{who.name}</Link>, {who.role}, {date}
      {note && `: ${note}`}
    </span>
  )
}

export const problemUrl = (slug: string, claim: Claim) =>
  `${REPO}/issues/new?${new URLSearchParams({
    template: 'problem.yml',
    title: `Problem in ${slug}: ${claim.id}`,
    scene: slug,
    claim: `${claim.id}: ${claim.text}`,
  })}`

/** Every claim of the lesson with its sources, scale by scale. */
export function Sources({
  lesson,
  current,
  onClose,
  onScale,
}: {
  lesson: ReadyLesson
  current: number
  onClose(): void
  onScale(i: number): void
}) {
  const { scene, status } = lesson
  return (
    <aside className="sources" aria-label="Sources">
      <header>
        <h2>Sources</h2>
        <button className="quiet" onClick={onClose} aria-label="Close sources">
          <CloseIcon />
        </button>
        <p>
          {status.badge === 'draft'
            ? 'No expert has checked this lesson yet. Every claim still links to where it comes from.'
            : `Experts have checked ${status.checked} of ${status.total} facts and pictures.`}{' '}
          <Link href={`/review/${lesson.slug}`}>Check it yourself</Link>
        </p>
      </header>
      {scene.citations.scales.map((s, i) => (
        <section key={s.id} className={i === current ? 'here' : undefined}>
          <h3>
            <button onClick={() => onScale(i)}>{s.name}</button>
          </h3>
          <ul>
            {s.claims.map((c) => (
              <li key={c.id}>
                <p>{c.text}</p>
                <p className="meta">
                  {c.sources.map((x) => (
                    <SourceLink key={x.type + x.id} source={x} />
                  ))}
                  <span className={`basis ${c.basis}`}>{BASIS[c.basis]}</span>
                </p>
                <p className="meta">
                  <CheckedBy item={status.items[`claim:${c.id}`]} />
                  <a href={problemUrl(lesson.slug, c)}>Report a problem</a>
                </p>
              </li>
            ))}
          </ul>
          {!!s.simplifications.length && (
            <p className="simple">
              <b>Simplified:</b> {s.simplifications.join('. ')}.
            </p>
          )}
        </section>
      ))}
      <footer>
        Made by{' '}
        {scene.citations.authors.map((a) => (
          <a key={a.github} href={`https://github.com/${a.github}`}>
            {a.name}
          </a>
        ))}{' '}
        with {scene.citations.modelUsed}
      </footer>
    </aside>
  )
}
