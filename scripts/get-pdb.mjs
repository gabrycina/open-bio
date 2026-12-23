// node scripts/get-pdb.mjs 1UBQ 2HHB:AB ...
// Downloads entries from rcsb.org into build/atlas/data, keeping only what a drawing needs:
// folds, symmetry and the atoms of the first model. ":AB" keeps just those chains.
// "/2" keeps every second CA atom (P atom in RNA) and nothing else, for giants that are drawn as soft shapes.
// Those often exist only as mmCIF; of a chain name like K3, the first letter is kept.
import { writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const KEEP = /^(HEADER|TITLE|HELIX|SHEET|MODRES|REMARK 350|ATOM|HETATM|TER|END)/
await Promise.all(
  process.argv.slice(2).map(async (arg) => {
    const [, id, chains, every] = arg.match(/^(\w+)(?::(\w+))?(?:\/(\d+))?$/)
    if (every) return save(id, await thin(id, chains, +every))
    const r = await fetch(`https://files.rcsb.org/download/${id}.pdb`)
    if (!r.ok) throw new Error(`${id}: ${r.status}`)
    const lines = []
    for (const l of (await r.text()).split('\n')) {
      if (l.startsWith('ENDMDL')) break
      if (!KEEP.test(l)) continue
      const atom = /^(ATOM|HETATM)/.test(l)
      if (atom && (l.slice(17, 20) === 'HOH' || (chains && !chains.includes(l[21])))) continue
      lines.push(atom ? l.slice(0, 54).padEnd(76) + l.slice(76, 78) : l.trimEnd())
    }
    await save(id, lines)
  }),
)
async function save(id, lines) {
  const file = `build/atlas/data/${id}.pdb.gz`,
    bytes = gzipSync(lines.join('\n') + '\n', { level: 9 })
  await writeFile(file, bytes)
  console.log(file, (bytes.length / 1024).toFixed(0), 'kB')
}
async function thin(id, chains, every) {
  const r = await fetch(`https://files.rcsb.org/download/${id}.cif`)
  if (!r.ok) throw new Error(`${id}: ${r.status}`)
  const names = [],
    lines = []
  let n = 0
  for (const l of (await r.text()).split('\n')) {
    if (l.startsWith('_atom_site.')) names.push(l.slice(11).trim())
    if (!l.startsWith('ATOM')) continue
    const v = l.split(/\s+/),
      get = (name) => v[names.indexOf(name)],
      chain = get('auth_asym_id')[0]
    if (!['CA', 'P'].includes(get('label_atom_id')) || (chains && !chains.includes(chain)) || n++ % every)
      continue
    lines.push(
      `ATOM  ${String(lines.length % 1e5).padStart(5)}  ${get('label_atom_id').padEnd(4)}${get('label_comp_id').padStart(3)} ${chain}${get('auth_seq_id').padStart(4)}    ` +
        ['Cartn_x', 'Cartn_y', 'Cartn_z'].map((k) => (+get(k)).toFixed(1).padStart(8)).join('') +
        ' '.repeat(22) +
        ' C',
    )
  }
  return lines
}
