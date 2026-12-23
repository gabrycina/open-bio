// The contract every scene and every open prompt must meet. Runs on each pull request.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { frontMatter } from '../build/catalog-plugin'
import { CHAPTERS } from '../src/content/chapters'
import { validateCitations, type Reviewers } from '../src/content/citations'
import reviewers from '../src/content/reviewers.json'
import type { SceneMeta } from '../src/content/scene'
import map from '../curriculum/mit-7016-map.json'

const scenes = import.meta.glob<{ default: SceneMeta }>('../src/scenes/*/scene.ts', { eager: true }),
  folders = readdirSync('src/scenes').filter((f) => !f.startsWith('.')),
  chapters = CHAPTERS.map((c) => c.id),
  DATA = /\.(pdb|cif|json|glb|gltf|obj|stl|ply|bin|png|jpe?g|webp|ktx2|hdr|svg)$/,
  OWN = ['citations.json', 'poster.webp', 'start.webp']

describe.each(folders)('scene %s', (slug) => {
  const folder = `src/scenes/${slug}`,
    files = readdirSync(folder)

  test('has all its files', () => {
    for (const f of ['scene.ts', 'runtime.ts', ...OWN]) expect(files, `${folder} needs ${f}`).toContain(f)
  })
  test('describes itself', () => {
    const { default: scene } = scenes[`../src/scenes/${slug}/scene.ts`]
    expect(scene.slug).toBe(slug)
    expect(slug).toMatch(/^_?[a-z0-9]+(-[a-z0-9]+)*$/)
    expect(chapters, 'chapter must be an id from src/content/chapters.ts').toContain(scene.chapter)
    expect(scene.title.length).toBeGreaterThan(5)
    expect(scene.title.length, 'keep the title under 60 characters').toBeLessThanOrEqual(60)
    expect(scene.summary.length).toBeGreaterThan(20)
    expect(scene.summary.length, 'keep the summary under 160 characters').toBeLessThanOrEqual(160)
    expect(scene.keywords.length).toBeGreaterThan(0)
    expect(scene.stops.length, 'one stop for every scale').toBe(scene.citations.scales.length)
    scene.stops.forEach((s, i) => {
      expect(s).toBeGreaterThan(i ? scene.stops[i - 1] : -1)
      expect(s).toBeLessThanOrEqual(1)
    })
  })
  test('cites a source for every claim', () => {
    const citations = JSON.parse(readFileSync(`${folder}/citations.json`, 'utf8'))
    expect(validateCitations(citations, reviewers as Reviewers)).toEqual([])
  })
  test('lists every data file as an asset with its license', () => {
    const { assets } = scenes[`../src/scenes/${slug}/scene.ts`].default.citations,
      listed = assets.map((a) => a.file)
    for (const f of files.filter((f) => DATA.test(f) && !OWN.includes(f)))
      expect(listed, `add ${f} to assets in citations.json`).toContain(f)
    for (const f of listed) expect(existsSync(`${folder}/${f}`), `asset ${f} is missing`).toBe(true)
  })
  test('draws without touching the page or the network', () => {
    for (const f of files.filter((f) => f.endsWith('.ts') && f !== 'scene.ts'))
      expect(
        readFileSync(`${folder}/${f}`, 'utf8'),
        `${f}: scenes run in a worker and carry their own data`,
      ).not.toMatch(/\b(document|window|localStorage)\.|\bfetch\(|XMLHttpRequest|\beval\(|importScripts/)
  })
})

const prompts = readdirSync('prompts/intro-to-bio/open').filter((f) => f.endsWith('.md'))
describe('open prompts', () => {
  test.each(prompts)('%s is complete', (file) => {
    const text = readFileSync(`prompts/intro-to-bio/open/${file}`, 'utf8'),
      p = frontMatter(text) as {
        slug: string
        chapter: string
        title: string
        summary: string
        scales: { sizeMeters: number }[]
      }
    expect(p.slug + '.md').toBe(file)
    expect(chapters).toContain(p.chapter)
    expect(p.title && p.summary).toBeTruthy()
    expect(p.scales.length).toBeGreaterThanOrEqual(4)
    p.scales.reduce((a, b) => (expect(b.sizeMeters).toBeLessThan(a.sizeMeters), b))
    expect(text).toContain('citations.json')
    expect(text).toContain('Real structures')
  })
  test('teaching order names only lessons that exist', () => {
    const known = [...folders, ...prompts.map((f) => f.slice(0, -3))]
    for (const c of CHAPTERS) for (const slug of c.order) expect(known).toContain(slug)
  })
  test('the course map points only at lessons that exist, and leaves no concept out', () => {
    const known = [...folders, ...prompts.map((f) => f.slice(0, -3))]
    for (const l of map.lectures as { concepts: { text: string; scenes: string[] }[] }[])
      for (const c of l.concepts) {
        expect(c.scenes.length, c.text).toBeGreaterThan(0)
        for (const s of c.scenes) expect(known).toContain(s)
      }
  })
})
