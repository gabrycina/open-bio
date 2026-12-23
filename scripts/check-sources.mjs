// npm run check-sources [-- atlas | <scene-slug> ...]
// Asks each public database whether the cited entry exists. It cannot tell whether the
// entry supports the claim: a person has to read it.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'vite'
import { frontMatter } from '../build/catalog-plugin.ts'

const wanted = process.argv.slice(2),
  uses = new Map() // "type id" -> places that cite it
const add = (type, id, where) => {
  const key = `${type} ${id}`
  uses.set(key, [...(uses.get(key) ?? []), where])
}
for (const slug of readdirSync('src/scenes')) {
  const file = `src/scenes/${slug}/citations.json`
  if (!existsSync(file) || (wanted.length && !wanted.includes(slug))) continue
  for (const scale of JSON.parse(readFileSync(file, 'utf8')).scales)
    for (const claim of scale.claims)
      for (const s of claim.sources) add(s.type, s.id, `${slug}, claim ${claim.id}`)
}
if (!wanted.length || wanted.includes('atlas')) {
  const server = await createServer({
      server: { middlewareMode: true, ws: false },
      logLevel: 'error',
      appType: 'custom',
    }),
    { views } = await server.ssrLoadModule('/src/atlas/views/index.ts'),
    { places } = await server.ssrLoadModule('/src/atlas/places.ts')
  await server.close()
  for (const v of views)
    for (const c of v.claims) for (const s of c.sources) add(s.type, s.id, `${v.id}, claim ${c.id}`)
  for (const p of places) for (const s of p.sources) add(s.type, s.id, `place ${p.id}`)
}
if (!wanted.length)
  for (const f of readdirSync('prompts/intro-to-bio/open'))
    for (const id of frontMatter(readFileSync(`prompts/intro-to-bio/open/${f}`, 'utf8')).structures)
      add('pdb', id, `prompt ${f}`)

const address = {
  pdb: (id) => `https://data.rcsb.org/rest/v1/core/entry/${id}`,
  ligand: (id) => `https://data.rcsb.org/rest/v1/core/chemcomp/${id}`,
  bionumbers: (id) => `https://bionumbers.hms.harvard.edu/bionumber.aspx?id=${id}`,
  uniprot: (id) => `https://rest.uniprot.org/uniprotkb/${id}.json?fields=accession`,
  doi: (id) => `https://doi.org/api/handles/${id}`,
  pubmed: (id) =>
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${id}`,
  openstax: (id) => `https://openstax.org/books/biology-2e/pages/${id}`,
}
/** true: exists. false: does not. null: the database did not answer. */
async function exists(type, id) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(address[type](id), {
        // OpenStax pages are only asked for their status, never read
        method: type === 'openstax' ? 'HEAD' : 'GET',
        signal: AbortSignal.timeout(15_000),
      })
      if (r.status === 404 || r.status === 400) return false
      if (r.ok) {
        if (type === 'pubmed') return !(await r.json()).result?.[id]?.error
        await r.body?.cancel()
        return true
      }
    } catch {
      // try again
    }
    await new Promise((done) => setTimeout(done, 800 * (attempt + 1)))
  }
  return null
}

const queue = [...uses],
  missing = [],
  silent = []
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let next; (next = queue.pop());) {
      const [key, places] = next,
        [type, id] = key.split(' '),
        found = await exists(type, id)
      if (found === false) missing.push(`${type} ${id} does not exist (${places.join('; ')})`)
      if (found === null) silent.push(`${type} ${id}`)
    }
  }),
)
console.log(`${uses.size - missing.length - silent.length} of ${uses.size} sources exist.`)
if (silent.length) console.log(`No answer, so not checked: ${silent.join(', ')}`)
if (missing.length) {
  console.error(missing.join('\n'))
  process.exit(1)
}
