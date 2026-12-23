import { chapters, lessons, readyLessons, REPO, reviewers, type WaitingLesson } from '../content/catalog'
import { Link } from './Link'
import { SizeBar } from './SizeBar'

export function ReviewersPage() {
  const people = Object.entries(reviewers)
  return (
    <main className="page">
      <h1>How lessons get checked</h1>
      <p className="lead">
        Lessons are published first and checked by experts afterwards, one fact at a time. You always see what
        has been checked, by whom and when.
      </p>
      <dl className="rules">
        <dt>Community draft</dt>
        <dd>Every claim has a source, but no expert has checked it yet.</dd>
        <dt>Some facts checked</dt>
        <dd>An independent expert has checked the items that carry their name.</dd>
        <dt>Expert checked</dt>
        <dd>Every fact and every picture was checked, and nobody disputes any of them.</dd>
        <dt>Who can check</dt>
        <dd>
          People with a PhD in the field or working toward one, medical doctors for medical facts, and authors
          of published work on the topic. Nobody can check their own scene.
        </dd>
        <dt>When something changes</dt>
        <dd>
          If a fact is edited, its check is cleared and it asks to be looked at again. Other checks stay.
        </dd>
        <dt>When experts disagree</dt>
        <dd>The item is marked as disputed. We then describe both views, soften the claim or remove it.</dd>
      </dl>
      <h2>Reviewers</h2>
      {people.length ? (
        <ul className="people">
          {people.map(([id, p]) => (
            <li key={id}>
              <strong>{p.name}</strong> {p.role}, {p.field.join(', ')}{' '}
              {p.orcid && <a href={`https://orcid.org/${p.orcid}`}>ORCID</a>}
            </li>
          ))}
        </ul>
      ) : (
        <p>
          Nobody yet. If you know one of these topics well, you can be the first:{' '}
          {readyLessons.map((l, i) => (
            <span key={l.slug}>
              {i > 0 && ', '}
              <Link href={`/review/${l.slug}`}>{l.title}</Link>
            </span>
          ))}
          .
        </p>
      )}
    </main>
  )
}

export function ContributePage() {
  const open = lessons.filter((l): l is WaitingLesson => !l.ready)
  return (
    <main className="page">
      <h1>Build a lesson</h1>
      <p className="lead">
        Pick a topic, give its prompt to a strong coding agent, and open one pull request. Your name stays on
        the scene.
      </p>
      <ol className="steps">
        <li>
          <strong>Claim a lesson.</strong> Comment on its issue so nobody builds the same one.
        </li>
        <li>
          <strong>Run the prompt.</strong> It has the story, the measured structures and the facts that are
          easy to get wrong.
        </li>
        <li>
          <strong>Look hard at the pictures.</strong> Most of the work is making each scale clear and each
          hand-over invisible.
        </li>
        <li>
          <strong>Open a pull request.</strong> It touches one folder, and checks run on their own.
        </li>
      </ol>
      <div className="actions">
        <a className="button primary" href={`${REPO}/issues?q=is%3Aopen+label%3A%22good+first+issue%22`}>
          Browse open lessons on GitHub
        </a>
        <a className="button" href={`${REPO}/blob/main/CONTRIBUTING.md`}>
          Read the guide
        </a>
      </div>
      <p>
        Know the science but not the code? <Link href="/reviewers">Check facts instead.</Link>
      </p>
      <h2>{open.length} lessons are waiting</h2>
      {chapters.map((c) => {
        const mine = c.lessons.filter((l) => !l.ready)
        return (
          !!mine.length && (
            <section key={c.id}>
              <h3>{c.title}</h3>
              <ul className="rows">
                {mine.map((l) => (
                  <li key={l.slug}>
                    <Link href={`/scene/${l.slug}`}>{l.title}</Link>
                    <SizeBar range={l.range} />
                  </li>
                ))}
              </ul>
            </section>
          )
        )
      })}
    </main>
  )
}
