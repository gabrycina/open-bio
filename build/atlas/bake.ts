// Draws every place once and saves the result as packs. Run through scripts/bake.mjs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { HUE } from '../../src/atlas/palette'
import { places } from '../../src/atlas/places'
import * as cell from './places/cell'
import * as fats from './places/lipids'
import * as machines from './places/machines'
import * as nucleic from './places/nucleic'
import { Pack } from './pack'

const OUT = 'src/atlas/packs'
type Drawn = Record<string, unknown>

/** The name says which packs a function makes, so one place can be redrawn alone. */
const drawings: Record<string, () => Drawn> = {
  cell: cell.cell,
  nucleus: cell.nucleus,
  golgi: cell.golgi,
  mitochondrion: cell.mitochondrion,
  mitochondria: cell.mitochondria,
  sizes: cell.sizes,
  dna: nucleic.dna,
  pairs: nucleic.pairs,
  nucleotide: nucleic.nucleotide,
  sugars: nucleic.sugars,
  trna: nucleic.trna,
  nucleosome: nucleic.nucleosome,
  chromatin: () => {
    const { thread, beads } = machines.chromatin(nucleic.nucleosome())
    return {
      'chromatin-0': new Pack()
        .swarm('beads', nucleic.bead(), beads, HUE.white, { spec: 0.18 })
        .mesh('DNA', thread, { spec: 0.2 }),
    }
  },
  ribosome: machines.ribosome,
  microtubule: machines.microtubule,
  motor: machines.motor,
  endocytosis: machines.endocytosis,
  ldl: () => ({ 'ldl-0': fats.ldl() }),
  membrane: fats.membrane,
  assembly: fats.assembly,
  micelle: fats.micelle,
  phospholipid: fats.phospholipid,
  'fatty-acids': fats.fattyAcids,
}

export function bake(only: string[]) {
  mkdirSync(OUT, { recursive: true })
  const made = new Set<string>()
  let total = 0
  for (const [name, draw] of Object.entries(drawings)) {
    if (only.length && !only.includes(name)) continue
    const t = Date.now()
    for (const [file, pack] of Object.entries(draw())) {
      if (!(pack instanceof Pack)) continue
      for (const fine of pack.fine ? [false, true] : [false]) {
        const bytes = pack.bytes(fine),
          name = file + (fine ? '-fine' : '')
        total += bytes.length
        made.add(name + '.bin')
        writeFileSync(`${OUT}/${name}.bin`, bytes)
        console.log(`${name.padEnd(22)} ${(bytes.length / 1024).toFixed(0).padStart(6)} kB`)
      }
    }
    if (Date.now() - t > 4000) console.log(`  took ${((Date.now() - t) / 1000).toFixed(1)} s`)
  }
  if (!only.length) {
    const wanted = new Set(places.flatMap((p) => p.levels.map((l) => l.pack + '.bin')))
    for (const f of readdirSync(OUT))
      if (!made.has(f) || !wanted.has(f.replace('-fine', ''))) rmSync(`${OUT}/${f}`)
    for (const f of wanted) if (!readdirSync(OUT).includes(f)) throw new Error(`${f} was not drawn`)
  }
  console.log(`total ${(total / 1048576).toFixed(1)} MB`)
}
