import { REPO, reviewers } from '../content/catalog'
import { Link } from './Link'

export function ReviewersPage() {
  const people = Object.entries(reviewers)
  return (
    <main className="page">
      <h1>How checking works</h1>
      <p className="lead">
        Pictures are published first and checked by experts afterwards, one fact at a time, right inside the
        picture. You always see what has been checked, by whom and when.
      </p>
      <dl className="rules">
        <dt>Not checked yet</dt>
        <dd>Every claim has a source, but no expert has checked it yet.</dd>
        <dt>Some facts checked</dt>
        <dd>An independent expert has checked the items that carry their name.</dd>
        <dt>Expert checked</dt>
        <dd>Every fact and every picture was checked, and nobody disputes any of them.</dd>
        <dt>Who can check</dt>
        <dd>
          People with a PhD in the field or working toward one, medical doctors for medical facts, and authors
          of published work on the topic. Nobody can check their own work.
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
          <Link href="/?review">start reviewing on the map</Link>.
        </p>
      )}
    </main>
  )
}

export function ContributePage() {
  return (
    <main className="page">
      <h1>Contributing is on hold for a moment</h1>
      <p className="lead">
        Open Bio is moving from separate zooms to one connected map. Until that is steady, please do not start
        new scenes: they would have to be redone.
      </p>
      <p>
        Checking what is already drawn is open to everyone who knows the field.{' '}
        <Link href="/?review">Start on the map</Link>, or{' '}
        <Link href="/reviewers">read how checking works</Link>.
      </p>
      <p>
        The code is <a href={REPO}>on GitHub</a>.
      </p>
    </main>
  )
}
