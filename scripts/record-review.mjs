// For maintainers. Turns a review issue into a review record.
//   npm run record-review -- <issue number or text file> --id ada-lovelace --identity github-orcid
// Confirm who the person is first; BIO_REVIEW.md says how. Then commit the two changed files.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { createServer } from 'vite'
import { pictureOf } from '../build/catalog-plugin.ts'
import { sceneStatus, validateCitations, validateReviews } from '../src/content/citations.ts'
import { parseReview } from './review-text.ts'

const METHODS = ['github-orcid', 'orcid-lists-github', 'institutional-page'],
  PEOPLE = 'src/content/reviewers.json',
  stop = (message) => {
    console.error(message)
    process.exit(1)
  }
const {
  values: { id, identity },
  positionals: [from],
} = parseArgs({ allowPositionals: true, options: { id: { type: 'string' }, identity: { type: 'string' } } })
if (!from || !/^[a-z0-9-]+$/.test(id ?? '') || !METHODS.includes(identity))
  stop(
    `Usage: npm run record-review -- <issue number or file> --id <short-name> --identity <${METHODS.join(' | ')}>`,
  )

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }),
  issue = existsSync(from) ? null : JSON.parse(gh('issue', 'view', from, '--json', 'body,url,author')),
  review = parseReview(issue ? issue.body : readFileSync(from, 'utf8')),
  isMap = review.scene === 'atlas',
  file = isMap ? 'src/atlas/reviews.json' : `src/scenes/${review.scene}/citations.json`
if (!/^[a-z0-9-]+$/.test(review.scene) || !existsSync(file))
  stop(`There is no scene called "${review.scene}".`)

const citations = JSON.parse(readFileSync(file, 'utf8')),
  people = JSON.parse(readFileSync(PEOPLE, 'utf8')),
  me = gh('api', 'user', '--jq', '.login').trim(),
  today = new Date().toISOString().slice(0, 10),
  github = issue?.author.login,
  status = isMap ? await mapStatus() : () => sceneStatus(citations, pictureOf(review.scene), people),
  { items } = status()
if (github && citations.authors.some((a) => a.github.toLowerCase() === github.toLowerCase()))
  stop(`${github} worked on this scene, so they cannot check it.`)
for (const i of review.items) {
  if (!items[i.target]) stop(`${i.target} is not in this scene.`)
  if (items[i.target].hash !== i.hash)
    console.warn(`${i.target} changed after it was checked, so it stays open.`)
}
const orcid = review.link.match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/)?.[0]
people[id] ??= {
  name: review.name,
  role: review.role,
  field: review.field.split(',').map((f) => f.trim()),
  ...(github && { github }),
  ...(orcid ? { orcid } : { page: review.link }),
  identity: { method: identity, by: me, date: today },
}
citations.reviews.push({
  reviewer: id,
  date: today,
  via: issue?.url ?? 'email',
  recordedBy: me,
  items: review.items,
})
const problems = isMap ? validateReviews(citations.reviews, people) : validateCitations(citations, people)
if (problems.length) stop(problems.join('\n'))
writeFileSync(PEOPLE, JSON.stringify(people, null, 2) + '\n')
writeFileSync(file, JSON.stringify(citations, null, 2) + '\n')
const now = status()
console.log(`${review.scene}: ${now.checked} of ${now.total} checked, ${now.disputed} disputed.`)

/** The map is written in TypeScript modules, so Vite reads them for us. */
async function mapStatus() {
  const server = await createServer({
      server: { middlewareMode: true, ws: false },
      logLevel: 'error',
      appType: 'custom',
    }),
    { makeChecks, atlasStatus } = await server.ssrLoadModule('/src/atlas/content.ts'),
    { default: prints } = await server.ssrLoadModule('virtual:packs')
  await server.close()
  const { all } = makeChecks(prints)
  return () => atlasStatus(all, citations, people)
}
