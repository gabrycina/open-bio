// The shape of every scene's citations.json, and the rules that turn expert reviews
// into a status. Nobody writes the status by hand: it is always worked out from here.

export type SourceType = 'pdb' | 'ligand' | 'uniprot' | 'doi' | 'pubmed' | 'bionumbers' | 'openstax'
export interface Source {
  type: SourceType
  /** 6OIM, P01116, 10.1038/..., 31666701, or an OpenStax page slug such as 5-1-components-and-structure */
  id: string
  /** the exact place in the source that supports the claim, so a reviewer finds it in seconds */
  locator: string
}

/** measured: read from data. modelled: worked out from data. illustrated: drawn to explain. */
export type Basis = 'measured' | 'modelled' | 'illustrated'
export interface Claim {
  /** never changes and is never reused */
  id: string
  text: string
  basis: Basis
  sources: Source[]
}

export interface Scale {
  id: string
  /** true size of the thing named, in metres */
  sizeMeters: number
  /** the same size for people: "10 cm" */
  size: string
  name: string
  /** one plain sentence shown while the scene is at this scale */
  caption: string
  /** what the picture leaves out or changes */
  simplifications: string[]
  claims: Claim[]
}

export interface Asset {
  file: string
  origin: string
  url?: string
  license: string
}

export interface Author {
  name: string
  github: string
}

export type Verdict = 'correct' | 'wrong' | 'not_my_field'
export interface ReviewItem {
  /** claim:<id> or scale:<id> */
  target: string
  /** fingerprint of the exact version that was checked */
  hash: string
  verdict: Verdict
  note?: string
}
export interface Review {
  /** key in src/content/reviewers.json */
  reviewer: string
  date: string
  /** link to the review issue, or "email" */
  via: string
  recordedBy: string
  items: ReviewItem[]
}

export interface Citations {
  authors: Author[]
  modelUsed: string
  scales: Scale[]
  assets: Asset[]
  reviews: Review[]
}

export interface Reviewer {
  name: string
  role: string
  field: string[]
  affiliation?: string
  github?: string
  orcid?: string
  page?: string
  /** how a maintainer confirmed who this is */
  identity: { method: 'github-orcid' | 'orcid-lists-github' | 'institutional-page'; by: string; date: string }
}
export type Reviewers = Record<string, Reviewer>

// ---- links ------------------------------------------------------------------
export const SOURCE_NAME: Record<SourceType, string> = {
  pdb: 'PDB',
  ligand: 'PDB molecule',
  bionumbers: 'BioNumbers',
  uniprot: 'UniProt',
  doi: 'DOI',
  pubmed: 'PubMed',
  openstax: 'OpenStax Biology 2e',
}
export function sourceUrl({ type, id }: Pick<Source, 'type' | 'id'>) {
  return {
    pdb: `https://www.rcsb.org/structure/${id}`,
    ligand: `https://www.rcsb.org/ligand/${id}`,
    bionumbers: `https://bionumbers.hms.harvard.edu/bionumber.aspx?id=${id}`,
    uniprot: `https://www.uniprot.org/uniprotkb/${id}/entry`,
    doi: `https://doi.org/${id}`,
    pubmed: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
    openstax: `https://openstax.org/books/biology-2e/pages/${id}`,
  }[type]
}

// ---- fingerprints -----------------------------------------------------------
/** Short stable hash (cyrb53). It spots edits; it is not meant to resist an attacker. */
export function fingerprint(text: string) {
  let a = 0xdeadbeef,
    b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(16).padStart(14, '0')
}
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()

export const claimHash = (c: Claim) =>
  fingerprint(
    JSON.stringify([c.id, tidy(c.text), c.basis, c.sources.map((s) => [s.type, s.id, tidy(s.locator)])]),
  )
/** `picture` is the fingerprint of the scene's drawing code, so a new drawing needs a new look. */
export const scaleHash = (s: Scale, picture: string) =>
  fingerprint(
    JSON.stringify([
      s.id,
      s.sizeMeters,
      s.size,
      tidy(s.name),
      tidy(s.caption),
      s.simplifications.map(tidy),
      picture,
    ]),
  )

// ---- status -----------------------------------------------------------------
export type ItemState = 'unchecked' | 'checked' | 'changed' | 'disputed'
export interface ItemStatus {
  target: string
  hash: string
  state: ItemState
  /** the reviews behind this state, newest first */
  by: { reviewer: string; date: string; note?: string }[]
}
export interface Status {
  badge: 'draft' | 'partly' | 'checked'
  checked: number
  total: number
  disputed: number
  items: Record<string, ItemStatus>
}

export type SceneStatus = Status

/** Works out where every item stands. `targets` pairs each item with its current fingerprint. */
export function statusOf(
  targets: [target: string, hash: string][],
  from: Pick<Citations, 'authors' | 'reviews'>,
  reviewers: Reviewers,
): Status {
  const authors = new Set(from.authors.map((a) => a.github.toLowerCase())),
    counts = (r: Review) => {
      const person = reviewers[r.reviewer]
      return !!person && !(person.github && authors.has(person.github.toLowerCase()))
    },
    reviews = from.reviews.filter(counts).sort((a, b) => b.date.localeCompare(a.date))
  const items: Record<string, ItemStatus> = {}
  const add = (target: string, hash: string) => {
    const all = reviews.flatMap((r) =>
        r.items
          .filter((i) => i.target === target && i.verdict !== 'not_my_field')
          .map((i) => ({ ...i, reviewer: r.reviewer, date: r.date })),
      ),
      current = all.filter((i) => i.hash === hash),
      wrong = current.filter((i) => i.verdict === 'wrong'),
      state: ItemState = wrong.length
        ? 'disputed'
        : current.length
          ? 'checked'
          : all.length
            ? 'changed'
            : 'unchecked'
    items[target] = {
      target,
      hash,
      state,
      by: (wrong.length ? wrong : current.length ? current : all).map(({ reviewer, date, note }) => ({
        reviewer,
        date,
        note,
      })),
    }
  }
  for (const [target, hash] of targets) add(target, hash)
  const list = Object.values(items),
    checked = list.filter((i) => i.state === 'checked').length
  return {
    items,
    checked,
    total: list.length,
    disputed: list.filter((i) => i.state === 'disputed').length,
    badge: checked === 0 ? 'draft' : checked === list.length ? 'checked' : 'partly',
  }
}
export const sceneStatus = (c: Citations, picture: string, reviewers: Reviewers) =>
  statusOf(
    c.scales.flatMap((s) => [
      [`scale:${s.id}`, scaleHash(s, picture)] as [string, string],
      ...s.claims.map((x) => [`claim:${x.id}`, claimHash(x)] as [string, string]),
    ]),
    c,
    reviewers,
  )

// ---- validation -------------------------------------------------------------
const ID: Record<SourceType, RegExp> = {
  pdb: /^[0-9][A-Z0-9]{3}$/,
  ligand: /^[A-Z0-9]{1,5}$/,
  bionumbers: /^\d{6}$/,
  uniprot: /^([OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9]([A-Z][A-Z0-9]{2}[0-9]){1,2})$/,
  doi: /^10\.\d{4,9}\/\S+$/,
  pubmed: /^\d{1,8}$/,
  openstax: /^\d+-(\d+-)?[a-z0-9-]+$/,
}
/** Licences that can live in an MIT repository. Share-alike and non-commercial ones cannot. */
export const LICENSES = [
  'CC0-1.0',
  'CC-BY-4.0',
  'CC-BY-3.0',
  'MIT',
  'BSD-3-Clause',
  'Apache-2.0',
  'OFL-1.1',
  'public-domain',
]

export function validateSource(src: Source, where: string): string[] {
  const out: string[] = []
  if (!ID[src.type]?.test(src.id)) out.push(`${where}: "${src.id}" is not a valid ${src.type} id`)
  if (!src.locator) out.push(`${where}: say where in ${src.id} the claim is supported (locator)`)
  return out
}
export function validateClaim(claim: Claim): string[] {
  const out: string[] = [],
    where = `claim "${claim.id}"`
  if (!/^[a-z0-9-]+$/.test(claim.id ?? ''))
    out.push(`${where}: id must be lowercase letters, digits and dashes`)
  if (!claim.text) out.push(`${where}: has no text`)
  if (!['measured', 'modelled', 'illustrated'].includes(claim.basis))
    out.push(`${where}: basis must be measured, modelled or illustrated`)
  if (!claim.sources?.length) out.push(`${where}: has no source`)
  return [...out, ...(claim.sources ?? []).flatMap((s) => validateSource(s, where))]
}
/** Returns every problem found, in words a contributor can act on. Empty means valid. */
export function validateCitations(c: Citations, reviewers: Reviewers = {}): string[] {
  const out: string[] = [],
    need = (ok: unknown, message: string) => {
      if (!ok) out.push(message)
    },
    seen = new Set<string>()
  need(c.authors?.length, 'authors: add at least one author with a name and a GitHub handle')
  for (const a of c.authors ?? []) need(a.name && a.github, 'authors: every author needs name and github')
  need(c.modelUsed, 'modelUsed: name the model that wrote the scene, or "none"')
  need((c.scales?.length ?? 0) >= 3, 'scales: a zoom needs at least 3 scales')
  need(!('verificationStatus' in c) && !('status' in c), 'status: remove it, it is worked out from reviews')
  let last = Infinity
  for (const s of c.scales ?? []) {
    const at = `scale "${s.id}"`
    need(/^[a-z0-9-]+$/.test(s.id ?? ''), `${at}: id must be lowercase letters, digits and dashes`)
    need(!seen.has(`scale:${s.id}`), `${at}: id is used twice`)
    seen.add(`scale:${s.id}`)
    need(s.sizeMeters > 0, `${at}: sizeMeters must be a positive number of metres`)
    need(s.sizeMeters < last, `${at}: sizeMeters must be smaller than the scale before it`)
    last = s.sizeMeters
    need(s.size && s.name && s.caption, `${at}: needs size, name and caption`)
    need((s.caption ?? '').length <= 110, `${at}: caption is longer than 110 characters`)
    need(Array.isArray(s.simplifications), `${at}: simplifications must be a list, even if empty`)
    need(s.claims?.length, `${at}: needs at least one claim with a source`)
    for (const claim of s.claims ?? []) {
      need(!seen.has(`claim:${claim.id}`), `claim "${claim.id}": id is used twice`)
      seen.add(`claim:${claim.id}`)
      out.push(...validateClaim(claim))
    }
  }
  need(Array.isArray(c.assets), 'assets: must be a list, even if empty')
  for (const a of c.assets ?? []) {
    need(a.file && a.origin, `asset "${a.file}": needs file and origin`)
    need(
      LICENSES.includes(a.license),
      `asset "${a.file}": license "${a.license}" is not one of ${LICENSES.join(', ')}`,
    )
  }
  return [...out, ...validateReviews(c.reviews, reviewers)]
}
export function validateReviews(reviews: Review[], reviewers: Reviewers): string[] {
  const out: string[] = [],
    need = (ok: unknown, message: string) => {
      if (!ok) out.push(message)
    }
  need(Array.isArray(reviews), 'reviews: must be a list, even if empty')
  for (const r of reviews ?? []) {
    need(
      reviewers[r.reviewer],
      `review by "${r.reviewer}": add this person to src/content/reviewers.json first`,
    )
    need(/^\d{4}-\d\d-\d\d$/.test(r.date), `review by "${r.reviewer}": date must look like 2027-01-31`)
    for (const i of r.items ?? [])
      need(
        ['correct', 'wrong', 'not_my_field'].includes(i.verdict) && (i.verdict !== 'wrong' || i.note),
        `review by "${r.reviewer}", ${i.target}: needs a verdict, and "wrong" needs a note`,
      )
  }
  return out
}
