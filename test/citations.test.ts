import { describe, expect, test } from 'vitest'
import {
  claimHash,
  sceneStatus,
  sourceUrl,
  validateCitations,
  type Citations,
  type Reviewers,
} from '../src/content/citations'
import { parseReview } from '../scripts/review-text'

const scale = (id: string, sizeMeters: number) => ({
  id,
  sizeMeters,
  size: 'x',
  name: id,
  caption: 'c',
  simplifications: [],
  claims: [
    {
      id: id + '-1',
      text: 'A fact.',
      basis: 'measured' as const,
      sources: [{ type: 'pdb' as const, id: '6OIM', locator: 'Coordinates' }],
    },
  ],
})
const make = (): Citations => ({
  authors: [{ name: 'A', github: 'maker' }],
  modelUsed: 'none',
  scales: [scale('a', 1), scale('b', 0.1), scale('c', 0.01)],
  assets: [],
  reviews: [],
})
const people: Reviewers = {
  ada: {
    name: 'Ada',
    role: 'PhD',
    field: ['x'],
    github: 'ada',
    identity: { method: 'github-orcid', by: 'm', date: '2027-01-01' },
  },
  maker: {
    name: 'Maker',
    role: 'PhD',
    field: ['x'],
    github: 'Maker',
    identity: { method: 'github-orcid', by: 'm', date: '2027-01-01' },
  },
}
const review = (
  reviewer: string,
  target: string,
  hash: string,
  verdict: 'correct' | 'wrong' = 'correct',
) => ({
  reviewer,
  date: '2027-01-02',
  via: 'email',
  recordedBy: 'm',
  items: [{ target, hash, verdict, note: 'n' }],
})

describe('validation', () => {
  test('accepts a complete file', () => expect(validateCitations(make(), people)).toEqual([]))
  test.each<[string, (c: Citations) => void, RegExp]>([
    ['sizes that do not shrink', (c) => (c.scales[1].sizeMeters = 2), /smaller than the scale before/],
    ['a claim with no source', (c) => (c.scales[0].claims[0].sources = []), /has no source/],
    ['a scale with no claim', (c) => (c.scales[0].claims = []), /at least one claim/],
    ['an invented id', (c) => (c.scales[0].claims[0].sources[0].id = 'KRAS'), /not a valid pdb id/],
    ['no locator', (c) => (c.scales[0].claims[0].sources[0].locator = ''), /locator/],
    [
      'a non-commercial asset',
      (c) => c.assets.push({ file: 'a.glb', origin: 'x', license: 'CC-BY-NC-4.0' }),
      /license/,
    ],
    ['a hand-written status', (c) => Object.assign(c, { verificationStatus: 'verified' }), /worked out/],
    ['an unknown reviewer', (c) => c.reviews.push(review('bob', 'claim:a-1', 'x')), /reviewers.json/],
  ])('rejects %s', (_, spoil, message) => {
    const c = make()
    spoil(c)
    expect(validateCitations(c, people).join('\n')).toMatch(message)
  })
})

describe('status', () => {
  const state = (c: Citations) => sceneStatus(c, 'p', people).items['claim:a-1'].state
  test('starts as a draft', () => expect(sceneStatus(make(), 'p', people).badge).toBe('draft'))
  test('a review counts until the claim is edited', () => {
    const c = make()
    c.reviews.push(review('ada', 'claim:a-1', claimHash(c.scales[0].claims[0])))
    expect(state(c)).toBe('checked')
    expect(sceneStatus(c, 'p', people).badge).toBe('partly')
    c.scales[0].claims[0].text = 'Another fact.'
    expect(state(c)).toBe('changed')
  })
  test('authors cannot check their own scene', () => {
    const c = make()
    c.reviews.push(review('maker', 'claim:a-1', claimHash(c.scales[0].claims[0])))
    expect(state(c)).toBe('unchecked')
  })
  test('one expert saying wrong is a dispute', () => {
    const c = make(),
      h = claimHash(c.scales[0].claims[0])
    c.reviews.push(review('ada', 'claim:a-1', h, 'wrong'))
    expect(state(c)).toBe('disputed')
  })
  test('a new drawing asks for a new look at the picture, not at the facts', () => {
    const c = make(),
      { items } = sceneStatus(c, 'p', people)
    c.reviews.push({
      ...review('ada', '', ''),
      items: Object.values(items).map((i) => ({ target: i.target, hash: i.hash, verdict: 'correct' })),
    })
    expect(sceneStatus(c, 'p', people).badge).toBe('checked')
    const later = sceneStatus(c, 'p2', people)
    expect(later.items['scale:a'].state).toBe('changed')
    expect(later.items['claim:a-1'].state).toBe('checked')
  })
})

test('review text reads the same from the form and from an email', () => {
  const lines = 'claim:a-1 correct 00000000000abc\nscale:a wrong 00000000000abd The cell is too big'
  const form = parseReview(
      `### Scene\n\ns\n\n### Name\n\nAda\n\n### Role\n\nPhD\n\n### Field\n\nx, y\n\n### Public link\n\nl\n\n### Answers\n\n\`\`\`text\n${lines}\n\`\`\``,
    ),
    mail = parseReview(`Scene: s\nName: Ada\nRole: PhD\nField: x, y\nPublic link: l\n\n${lines}`)
  expect(form).toEqual(mail)
  expect(form.items[1]).toEqual({
    target: 'scale:a',
    verdict: 'wrong',
    hash: '00000000000abd',
    note: 'The cell is too big',
  })
})
test('links go to the database itself', () =>
  expect(sourceUrl({ type: 'pdb', id: '6OIM' })).toBe('https://www.rcsb.org/structure/6OIM'))
