// Draws every place once and saves the result as packs. Run through scripts/bake.mjs.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { HUE } from '../../src/atlas/palette'
import { places } from '../../src/atlas/places'
import * as cell from './places/cell'
import * as cellsThatAct from './places/cells-that-act'
import * as cellsThatDivide from './places/cells-that-divide'
import * as lastCells from './places/last-cells'
import * as finalThree from './places/final-three'
import * as fats from './places/lipids'
import * as machines from './places/machines'
import * as dnaMachines from './places/machines-of-dna'
import * as dnaStories from './places/machines-of-dna-stories'
import * as laid from './places/cloning-and-overview'
import * as cloning from './places/cloning-and-overview-stories'
import * as numbers from './places/numbers-of-life'
import * as nucleic from './places/nucleic'
import * as proteins from './places/proteins'
import * as seeing from './places/seeing-and-signals'
import * as sugars from './places/sugars-genes-immunity'
import { signalsAndNerves } from './places/signals-and-nerves'
import { Pack } from './pack'

/** HD=1 draws finer copies, only for the painted pictures: nobody ever downloads them. */
const HD = !!process.env.HD,
  OUT = HD ? '.satellite' : 'src/atlas/packs'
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
  ubiquitin: proteins.ubiquitin,
  levels: proteins.levels,
  collagen: proteins.collagen,
  'collagen-changed': proteins.collagenChanged,
  lysozyme: proteins.lysozyme,
  hemoglobin: proteins.hemoglobin,
  sickle: proteins.sickle,
  gfp: proteins.gfp,
  antibody: proteins.antibody,
  mhc: proteins.mhc,
  cyclin: proteins.cyclin,
  abl: proteins.abl,
  her2: proteins.her2,
  protease: proteins.protease,
  virus: proteins.virus,
  cas9: proteins.cas9,
  polymerase: proteins.polymerase,
  transcriptase: proteins.transcriptase,
  gp120: proteins.gp120,
  checkpoint: proteins.checkpoint,
  nivolumab: proteins.nivolumab,
  ecori: proteins.ecori,
  ligase: proteins.ligase,
  receptor: proteins.receptor,
  transporter: proteins.transporter,
  chaperone: proteins.chaperone,
  tata: proteins.tata,
  retinoblastoma: proteins.retinoblastoma,
  ras: proteins.ras,
  'amino-acids': proteins.aminoAcids,
  'histone-charge': proteins.histoneCharge,
  dimer: dnaMachines.dimer,
  repair: dnaMachines.repair,
  proofreading: dnaMachines.proofreading,
  telomerase: dnaMachines.telomerase,
  'cap-and-tail': dnaMachines.capAndTail,
  synthetase: dnaMachines.synthetase,
  integrase: dnaMachines.integrase,
  fork: dnaStories.fork,
  pcr: dnaStories.pcr,
  splicing: dnaStories.splicing,
  'two-messages': dnaStories.twoMessages,
  reading: dnaStories.reading,
  mutations: dnaStories.mutations,
  'peptide-bond': sugars.peptide,
  'sugar-ring': sugars.ring,
  'glucose-chains': sugars.polymers,
  'blood-groups': sugars.blood,
  hydroxylase: sugars.hydroxylase,
  'dna-dyes': sugars.dyes,
  helpers: sugars.helpers,
  pax6: sugars.eyes,
  matured: sugars.matured,
  limit: seeing.limit,
  closer: seeing.closer,
  blinking: seeing.blinking,
  labels: seeing.labels,
  reach: seeing.reach,
  shuffle: seeing.shuffle,
  ...cellsThatDivide.drawings,
  ...cellsThatAct.drawings,
  mending: cloning.mending,
  plasmid: cloning.plasmid,
  cdna: cloning.cdna,
  clock: cloning.clock,
  library: laid.library,
  generations: laid.generations,
  'fly-embryo': laid.embryo,
  mutants: laid.mutants,
  cousins: laid.cousins,
  embrace: laid.embrace,
  ladder: laid.ladder,
  genomes: laid.genomes,
  stopper: numbers.stopper,
  polyps: numbers.polyps,
  escape: numbers.escape,
  pox: numbers.pox,
  pull: numbers.pull,
  plug: numbers.plug,
  guards: numbers.guards,
  spores: numbers.spores,
  family: numbers.family,
  array: numbers.array,
  patient: numbers.patient,
  ...signalsAndNerves,
  ...lastCells.drawings,
  ...finalThree.drawings,
}

/** Points are printed as [x, y, z] with one decimal. */
const round = (_: string, v: unknown) =>
  v && typeof v === 'object' && 'x' in v && 'y' in v && 'z' in v
    ? [v.x, v.y, v.z].map((n) => Math.round(Number(n) * 10) / 10)
    : v

export function bake(only: string[]) {
  mkdirSync(OUT, { recursive: true })
  const made = new Set<string>()
  let total = 0
  for (const [name, draw] of Object.entries(drawings)) {
    if (only.length && !only.includes(name)) continue
    const t = Date.now()
    for (const [file, pack] of Object.entries(draw())) {
      // where the parts ended up, for writing notes and pins
      if (only.length && !(pack instanceof Pack) && process.env.POINTS)
        console.log(name, JSON.stringify(pack, round))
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
  if (!only.length && !HD) {
    const wanted = new Set(places.flatMap((p) => p.levels.map((l) => l.pack + '.bin')))
    for (const f of readdirSync(OUT))
      if (!made.has(f) || !wanted.has(f.replace('-fine', ''))) rmSync(`${OUT}/${f}`)
    for (const f of wanted) if (!readdirSync(OUT).includes(f)) throw new Error(`${f} was not drawn`)
  }
  console.log(`total ${(total / 1048576).toFixed(1)} MB`)
}
