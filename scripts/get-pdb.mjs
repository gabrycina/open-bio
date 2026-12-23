// node scripts/get-pdb.mjs 1UBQ 2HHB:AB ...
// Downloads entries from rcsb.org into build/atlas/data, keeping only what a drawing needs:
// folds, symmetry and the atoms of the first model. ":AB" keeps just those chains.
import { writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const KEEP = /^(HEADER|TITLE|HELIX|SHEET|MODRES|REMARK 350|ATOM|HETATM|TER|END)/
await Promise.all(
  process.argv.slice(2).map(async (arg) => {
    const [id, chains] = arg.split(':'),
      r = await fetch(`https://files.rcsb.org/download/${id}.pdb`)
    if (!r.ok) throw new Error(`${id}: ${r.status}`)
    const lines = []
    for (const l of (await r.text()).split('\n')) {
      if (l.startsWith('ENDMDL')) break
      if (!KEEP.test(l)) continue
      const atom = /^(ATOM|HETATM)/.test(l)
      if (atom && (l.slice(17, 20) === 'HOH' || (chains && !chains.includes(l[21])))) continue
      lines.push(atom ? l.slice(0, 54).padEnd(76) + l.slice(76, 78) : l.trimEnd())
    }
    const file = `build/atlas/data/${id}.pdb.gz`,
      bytes = gzipSync(lines.join('\n') + '\n', { level: 9 })
    await writeFile(file, bytes)
    console.log(file, (bytes.length / 1024).toFixed(0), 'kB')
  }),
)
