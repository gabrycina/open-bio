// PDB entry 6OIM: human KRAS G12C with GDP and the drug sotorasib, at 1.65 ångströms.
import * as THREE from 'three'
import { V } from '../../engine/geometry'
import { centroid, parsePDB, type PdbAtom, type Structure } from '../../engine/structures'
import entry from './6oim.pdb?raw'

export interface Kras extends Structure {
  ligand: PdbAtom[]
  gdp: PdbAtom[]
  mg: PdbAtom[]
}

export function parseKras(text = entry): Kras {
  const { ss, protein, hetero } = parsePDB(text),
    named = (res: string) => hetero.filter((a) => a.res === res)
  return { ss, protein, hetero, ligand: named('MOV'), gdp: named('GDP'), mg: named('MG') }
}

// View direction (PDB frame) with the least protein in front of the drug.
// Found by sampling 3,000 directions against the deposited coordinates.
const POCKET_VIEW = V(-0.661, -0.612, -0.434).normalize()

// Rotate into the app's frame: +z faces the viewer through the pocket mouth,
// +y points to the C-terminus, the end that KRAS tethers to the membrane.
export function orient(s: Kras) {
  const c = centroid(s.protein),
    tail = centroid(s.protein.filter((a) => a.i >= 166)).sub(c)
  const z = POCKET_VIEW,
    y = tail.addScaledVector(z, -tail.dot(z)).normalize(),
    x = y.clone().cross(z)
  const m = new THREE.Matrix4().makeBasis(x, y, z).transpose()
  for (const a of [...s.protein, ...s.hetero]) a.p.sub(c).applyMatrix4(m)
  return s
}

// Sotorasib bond orders from the PDB chemical component dictionary (MOV).
export const DOUBLE_BONDS = new Set<string>(
  [
    'C27-C26',
    'C13-C12',
    'C28-C29',
    'C6-C30',
    'C3-C4',
    'N1-C2',
    'C5-C1',
    'C9-C10',
    'C11-N5',
    'C7-N3',
    'C8-O1',
    'C23-O2',
  ].flatMap((k) => [k, k.split('-').reverse().join('-')]),
)

// Measured, not assumed: non-covalent contacts between drug and pocket.
export interface Contact {
  a: PdbAtom
  b: PdbAtom
  /** distance in ångströms */
  d: number
  label: string
}
export function contacts(s: Kras) {
  const at = (i: number, name: string) => s.protein.find((a) => a.i === i && a.name === name)!,
    lig = (name: string) => s.ligand.find((a) => a.name === name)!
  const pair = (a: PdbAtom, b: PdbAtom, label: string): Contact => ({ a, b, d: a.p.distanceTo(b.p), label })
  const covalent = pair(at(12, 'SG'), lig('C25'), 'Cys12')
  const hbonds = [
    pair(at(16, 'NZ'), lig('O2'), 'Lys16'),
    pair(at(68, 'NH2'), lig('O3'), 'Arg68'),
    pair(at(63, 'O'), lig('O3'), 'Glu63'),
  ]
  const backbone = new Set(['N', 'C', 'O', 'CA'])
  const nearby: [number, string][] = [
    [95, 'His95'],
    [96, 'Tyr96'],
    [99, 'Gln99'],
    [72, 'Met72'],
    [103, 'Val103'],
  ]
  const hydrophobic = nearby.map(([i, label]) => {
    let best: Contact | null = null
    for (const b of s.protein)
      if (b.i === i && !backbone.has(b.name) && 'CS'.includes(b.el))
        for (const a of s.ligand)
          if (a.el === 'C') {
            const c = pair(b, a, label)
            if (!best || c.d < best.d) best = c
          }
    return best!
  })
  return { covalent, hbonds, hydrophobic }
}
