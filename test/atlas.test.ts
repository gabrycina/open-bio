// Guards the map: what these check is what is easy to break when adding a place or an idea.
import { describe, expect, test } from 'vitest'
import * as THREE from 'three'
import { AREAS, slug } from '../src/atlas/topics'
import map from '../curriculum/mit-7016-map.json'
import { readdirSync } from 'node:fs'
import { packPrints } from '../build/catalog-plugin'
import minis from '../src/atlas/minis.json'
import { ARRAYS, squeeze, unsqueeze } from '../src/atlas/packing'
import { makeChecks } from '../src/atlas/content'
import { cameraFor, makeFlight, pointIn, spotOf } from '../src/atlas/engine/space'
import { pathTo, placeById, places } from '../src/atlas/places'
import record from '../src/atlas/reviews.json'
import painted from '../src/atlas/painted/index.json'
import { viewById, views } from '../src/atlas/views'
import { wanted } from '../src/atlas/wanted'
import { codons } from '../src/atlas/ui/boards'
import { spread } from '../src/atlas/ui/charts'
import { find, topicById, topics } from '../src/atlas/ui/library'
import {
  statusOf,
  validateClaim,
  validateReviews,
  validateSource,
  type Review,
} from '../src/content/citations'
import reviewers from '../src/content/reviewers.json'
import type { Reviewers } from '../src/content/citations'
import { parseReview } from '../scripts/review-text'

const prints = packPrints(),
  checks = makeChecks(prints),
  DASHES = /—|--/

describe('places', () => {
  test.each(places.map((p) => [p.id, p] as const))('%s', (id, p) => {
    expect(places.filter((q) => q.id === id)).toHaveLength(1)
    if (p.in) expect(places.indexOf(placeById.get(p.in)!)).toBeLessThan(places.indexOf(p))
    for (const l of p.levels) expect(prints, `run npm run bake: ${l.pack} is missing`).toHaveProperty(l.pack)
    // detail comes in steps, from far to near
    expect(p.levels.map((l) => l.from)).toEqual(p.levels.map((l) => l.from).sort((a, b) => a - b))
    expect(p.sources.flatMap((s) => validateSource(s, `place ${id}`))).toEqual([])
    if (p.levels.length) expect(p.sources.length, 'where does its shape come from?').toBeGreaterThan(0)
    expect(p.about + p.name).not.toMatch(DASHES)
    for (const g of p.signs ?? []) expect(Math.hypot(...g.at), g.text).toBeLessThan(p.radius * 1.1)
  })
  test('nothing sits outside what holds it, unless it is a bench shown alone', () => {
    for (const p of places) {
      if (!p.in || p.quiet || p.in === 'world') continue
      const s = spotOf(p.id),
        up = spotOf(p.in)
      expect(s.p.distanceTo(up.p), p.id).toBeLessThan(up.r * 1.05)
      expect(s.r, p.id).toBeLessThan(up.r)
    }
  })
  test('zooming out of a bench leads somewhere that can be seen', () => {
    for (const p of places.filter((p) => p.quiet)) {
      const up = spotOf(p.in!).place
      expect(up.quiet, p.id).toBeFalsy()
      expect(up.levels.length, p.id).toBeGreaterThan(0)
    }
  })
  test('every drawing is used', () => {
    const used = new Set(places.flatMap((p) => p.levels.map((l) => l.pack)))
    expect(Object.keys(prints).filter((k) => !used.has(k))).toEqual([])
  })
})

test('every picture is there in all three sizes', () => {
  const large = readdirSync('src/atlas/thumbs').sort(),
    ids = large.map((f) => f.replace('.webp', '')).sort()
  expect(readdirSync('src/atlas/tiles').sort(), 'run npm run thumbs').toEqual(large)
  expect(minis, 'run npm run thumbs').toEqual(ids)
  for (const id of [...views.map((v) => v.id), ...places.filter((p) => p.levels.length).map((p) => p.id)])
    expect(ids, 'run npm run thumbs').toContain(id)
})

test('every painted picture shows something on the map, and we know where it goes', () => {
  const files = readdirSync('src/atlas/painted').filter((f) => f.endsWith('.webp'))
  expect(files.map((f) => f.replace('.webp', '')).sort()).toEqual(Object.keys(painted).sort())
  for (const id of Object.keys(painted)) expect(viewById.has(id) || placeById.has(id), id).toBe(true)
})

test('numbers come back as they went in', () => {
  const r = (n: number) => Array.from({ length: n }, (_, i) => Math.imul(i + 1, 2654435761))
  for (const [type, size] of [
    ['Int16', 4],
    ['Int8', 4],
    ['Uint8', 4],
    ['Uint16', 1],
    ['Uint32', 1],
  ] as const) {
    const a = ARRAYS[type].from([...r(396), 0, 32767, -32768, 65535]),
      bytes = squeeze(a, size)
    expect(unsqueeze(bytes, 0, { type, size, offset: 0, length: a.length })).toEqual(a)
  }
})

test('drawings use only the colors of the palette', () => {
  const files = import.meta.glob<string>(['../build/atlas/**/*.ts'], {
    eager: true,
    query: '?raw',
    import: 'default',
  })
  expect(Object.keys(files).length).toBeGreaterThan(4)
  for (const [file, text] of Object.entries(files)) expect(text.match(/'#[0-9a-f]{3,8}'/gi), file).toBeNull()
})

test('the page is flat: no blurred shadows', () => {
  const [css] = Object.values(
    import.meta.glob<string>('../src/atlas/ui/map.css', { eager: true, query: '?raw', import: 'default' }),
  )
  for (const [, value] of css.matchAll(/(?:box-shadow|--edge):([^;]+);/g))
    for (const [, blur] of value.matchAll(/(?:-?[\d.]+(?:px)? ){2}([\d.]+)(?:px)?/g))
      expect(Number(blur), value).toBe(0)
})

describe('ideas', () => {
  const claimIds = views.flatMap((v) => v.claims.map((c) => c.id))
  test('ids are never used twice', () => {
    expect(new Set(claimIds).size).toBe(claimIds.length)
    expect(new Set(views.map((v) => v.id)).size).toBe(views.length)
    // ideas open at their id and at their title
    const at = views.flatMap((v) => [...new Set([v.id, slug(v.title)])])
    expect(at.filter((a, i) => at.indexOf(a) !== i)).toEqual([])
  })
  test.each(views.map((v) => [v.id, v] as const))('%s', (_, v) => {
    const ideas = topicById.get(v.topic)?.ideas
    expect(
      ideas?.some((c) => c.text === v.idea),
      `"${v.idea}" is not an idea of ${v.topic}`,
    ).toBe(true)
    expect(placeById.get(v.place)?.levels.length).toBeGreaterThan(0)
    expect(v.claims.length).toBeGreaterThan(0)
    expect(v.claims.flatMap(validateClaim)).toEqual([])
    expect(v.simplified.length, 'every picture leaves something out: say what').toBeGreaterThan(0)
    expect(v.caption.length).toBeLessThanOrEqual(170)
    expect(
      JSON.stringify([v.title, v.caption, v.notes, v.simplified, v.claims.map((c) => c.text), v.board]),
    ).not.toMatch(DASHES)
    if (v.kind === 'process') expect(v.story, 'a process needs a story').toBeTruthy()
    const place = placeById.get(v.place)!
    for (const n of v.notes ?? []) expect(Math.hypot(...n.at), n.text).toBeLessThan(place.radius * 1.3)
    for (const { look } of v.claims) {
      if (look?.place) expect(placeById.has(look.place)).toBe(true)
      const at = placeById.get(look?.place ?? v.place)!
      if (look?.mark) expect(Math.hypot(...look.mark)).toBeLessThan(at.radius * 1.3)
    }
  })
  test('every topic is in one area, once', () => {
    const names = AREAS.flatMap(([, topics]) => topics)
    expect([...names].sort()).toEqual(map.lectures.map((l) => l.topic).sort())
    expect(new Set(names.map(slug)).size).toBe(names.length)
  })
  test('wanted ideas belong to a topic', () => {
    for (const w of wanted) expect(topicById.has(slug(w.topic)), w.text).toBe(true)
  })
  test('every idea on the map is one of its topic', () => {
    for (const v of views)
      expect(
        topicById.get(v.topic)?.ideas.map((c) => c.text),
        v.id,
      ).toContain(v.idea)
  })
})

describe('charts', () => {
  const charts = views.flatMap((v) => (typeof v.board === 'object' ? [[v.id, v.board] as const] : []))
  test.each(charts)('%s draws only what it says', (_, c) => {
    expect(c.title.length).toBeLessThanOrEqual(80)
    if (c.form === 'bars') {
      const full = c.full ?? Math.max(...c.rows.map((r) => r.value))
      for (const r of c.rows) {
        expect(r.value, r.name).toBeGreaterThanOrEqual(0)
        expect(r.value, r.name).toBeLessThanOrEqual(full)
        expect((c.key ?? [0]).length, r.name).toBeGreaterThan(r.of ?? 0)
      }
      expect(!!c.expected, 'say what the line on the bars means').toBe(c.rows.some((r) => r.expect))
      expect((c.key ?? []).length).toBeLessThanOrEqual(2)
    }
    if (c.form === 'spans')
      for (const r of c.rows) {
        expect(r.from, r.name).toBeGreaterThanOrEqual(c.scale[0])
        expect(r.to, r.name).toBeLessThanOrEqual(c.scale[1])
      }
    if (c.form === 'ladder') {
      const down = c.scale[1] > c.scale[0] ? 1 : -1
      c.rows.slice(1).forEach((r, i) => expect((r.at - c.rows[i].at) * down, r.show).toBeGreaterThan(0))
    }
    if (c.form === 'lines') expect(c.says.length, 'tell it in words too').toBeGreaterThan(40)
  })
  test('the genetic code has 64 words, 3 of them stops', () => {
    const count = (name: string) => codons.filter((c) => c.means === name).length
    expect(new Set(codons.map((c) => c.word)).size).toBe(64)
    expect(new Set(codons.map((c) => c.means)).size).toBe(21)
    expect([count('Stop'), count('Met'), count('Trp'), count('Leu'), count('Phe')]).toEqual([3, 1, 1, 6, 2])
    expect(codons.find((c) => c.word === 'AUG')?.means).toBe('Met')
  })
  test('labels on a ladder never cover each other, and move only when they must', () => {
    expect(spread([10, 12, 13, 90], 20)).toEqual([10, 30, 50, 90])
  })
})

describe('flying', () => {
  const from = cameraFor('cell'),
    to = cameraFor('base-pairs')
  test('starts and ends exactly where it should', () => {
    const f = makeFlight(from, to),
      cam = { c: new THREE.Vector3(), h: 0, q: new THREE.Quaternion() }
    f.at(0, cam)
    expect(cam.c.distanceTo(from.c)).toBeLessThan(from.h * 1e-6)
    f.at(1, cam)
    expect(cam.c.distanceTo(to.c)).toBeLessThan(to.h * 1e-3)
    expect(cam.h / to.h).toBeCloseTo(1, 6)
  })
  test('never takes long, never goes backwards in time, never breaks', () => {
    for (const a of places)
      for (const b of places) {
        const f = makeFlight(cameraFor(a.id), cameraFor(b.id)),
          cam = { c: new THREE.Vector3(), h: 0, q: new THREE.Quaternion() }
        expect(f.seconds).toBeGreaterThan(0)
        expect(f.seconds).toBeLessThan(4)
        for (const t of [0.2, 0.5, 0.8]) {
          f.at(t, cam)
          expect(Number.isFinite(cam.h) && cam.h > 0 && Number.isFinite(cam.c.x), `${a.id} to ${b.id}`).toBe(
            true,
          )
        }
      }
  })
  test('sizes are real: a base pair in a 17 µm cell is ten thousand times smaller', () => {
    expect(spotOf('cell').r * 2).toBeCloseTo(17.2e-6, 7)
    expect(pointIn(spotOf('dna'), [0, 10, 0]).distanceTo(spotOf('dna').p)).toBeCloseTo(1e-9, 12)
    expect(pathTo('base-pairs').map((p) => p.id)).toEqual([
      'world',
      'cell',
      'nucleus',
      'chromatin',
      'dna',
      'base-pairs',
    ])
  })
})

describe('search', () => {
  const first = (q: string) => {
    const [f] = find(q)
    return f?.type === 'view'
      ? f.view.id
      : f?.type === 'place'
        ? f.place.id
        : f?.type === 'topic'
          ? f.topic.id
          : f?.idea.text
  }
  test.each([
    ['nucleus', 'nucleus'],
    ['power', 'mitochondrion'],
    ['trna', 'rna-folds'],
    ['crispr', 'guide-finds-cas9-cuts'],
    ['1bna', 'dna'],
    ['trans fat', 'straight-and-bent-fats'],
    ['walks', 'a-motor-that-walks'],
    ['nerves', 'neurons-and-action-potentials'],
    ['hemoglobin', 'four-chains-four-irons'],
    // what the front page suggests
    ['how a cell divides', 'one-cell-becomes-two'],
    ['how DNA is copied', 'dna-replication'],
    ['antibody', 'four-chains-variable-tips'],
    ['CRISPR', 'guide-finds-cas9-cuts'],
    ['cancer', 'cancer-genes'],
  ])('%s finds %s', (q, id) => expect(first(q)).toBe(id))
  test('ideas that are not drawn yet can be found too', () => {
    // whichever is open today: ideas are drawn all the time
    const open = topics.flatMap((t) => t.ideas).find((i) => !i.views.length)
    if (open) expect(find(open.text)[0]).toMatchObject({ type: 'idea', idea: { text: open.text } })
    expect(find('zzz')).toEqual([])
    // what people ask for most leads to where they can help
    for (const q of ['covid', 'p53', 'muscle', 'photosynthesis', 'Ozempic'])
      expect(
        find(q).some((h) => h.type === 'idea' || h.type === 'view'),
        q,
      ).toBe(true)
  })
})

describe('reviews of the map', () => {
  const people: Reviewers = {
      ada: {
        name: 'Ada',
        role: 'PhD student',
        field: ['chemistry'],
        identity: { method: 'github-orcid', by: 'x', date: '2027-01-01' },
      },
    },
    targets = checks.all.map((c) => [c.target, c.hash] as [string, string]),
    review = (hash: string): Review => ({
      reviewer: 'ada',
      date: '2027-01-02',
      via: 'email',
      recordedBy: 'x',
      items: [{ target: 'place:dna', hash, verdict: 'correct' }],
    }),
    now = targets.find(([t]) => t === 'place:dna')![1]
  test('the record on file is valid', () => {
    expect(validateReviews(record.reviews as Review[], reviewers as Reviewers)).toEqual([])
  })
  test('a check counts for the version that was checked, and only for it', () => {
    const run = (hash: string) =>
      statusOf(targets, { authors: [], reviews: [review(hash)] }, people).items['place:dna']
    expect(run(now).state).toBe('checked')
    expect(run('00000000000000').state).toBe('changed')
  })
  test('a new drawing asks for a new look, and leaves the claims alone', () => {
    const next = makeChecks({ ...prints, 'pairs-0': 'different' }).all,
      moved = next.filter((c, i) => c.hash !== checks.all[i].hash).map((c) => c.target)
    const shown = views.filter((v) => v.place === 'base-pairs').map((v) => `view:${v.id}`)
    expect(shown.length).toBeGreaterThan(1)
    expect(moved.sort()).toEqual(['place:base-pairs', ...shown].sort())
  })
  test('what the page sends can be read back', () => {
    const lines = checks.all.map((c) => `${c.target} wrong ${c.hash} because`).join('\n'),
      { scene, items } = parseReview(`Scene: atlas\nName: A\nRole: B\nField: C\nPublic link: D\n\n${lines}`)
    expect(scene).toBe('atlas')
    expect(items).toHaveLength(checks.all.length)
  })
})
