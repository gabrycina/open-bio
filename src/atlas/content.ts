// Everything the page and the maintainer's scripts need to know about the map besides the
// drawings: the lectures, what can be checked, and what has been checked.
import { claimHash, fingerprint, statusOf, type Citations, type Reviewers } from '../content/citations'
import { placeById, places } from './places'
import type { Place, View, ViewClaim } from './types'
import { views } from './views'

export interface Check {
  /** claim:<id>, view:<id> or place:<id> */
  target: string
  hash: string
  place: Place
  view?: View
  claim?: ViewClaim
}
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()

/** `prints` holds a fingerprint of every drawing, so a new drawing needs a new look. */
export function makeChecks(prints: Record<string, string>) {
  const drawing = (p: Place) => [p.unit, p.radius, p.levels.map((l) => prints[l.pack])],
    ofView = new Map<string, Check[]>(),
    ofPlace = new Map<string, Check>()
  for (const v of views) {
    const place = placeById.get(v.place)!
    ofView.set(v.id, [
      ...v.claims.map((claim) => ({
        target: `claim:${claim.id}`,
        hash: claimHash(claim),
        place,
        view: v,
        claim,
      })),
      {
        target: `view:${v.id}`,
        hash: fingerprint(
          JSON.stringify([
            v.id,
            tidy(v.caption),
            (v.notes ?? []).map((n) => [n.text, n.sub, n.at]),
            v.simplified.map(tidy),
            v.board,
            drawing(place),
          ]),
        ),
        place,
        view: v,
      },
    ])
  }
  for (const p of places)
    if (p.levels.length)
      ofPlace.set(p.id, {
        target: `place:${p.id}`,
        hash: fingerprint(
          JSON.stringify([
            p.id,
            tidy(p.name),
            tidy(p.about),
            ...(p.signs ? [p.signs.map((s) => [s.text, s.at])] : []),
            p.sources.map((s) => [s.type, s.id, tidy(s.locator)]),
            drawing(p),
          ]),
        ),
        place: p,
      })
  return { ofView, ofPlace, all: [...[...ofView.values()].flat(), ...ofPlace.values()] }
}
export const atlasStatus = (
  all: Check[],
  record: Pick<Citations, 'authors' | 'reviews'>,
  people: Reviewers,
) =>
  statusOf(
    all.map((c) => [c.target, c.hash]),
    record,
    people,
  )
