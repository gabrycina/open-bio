// The shipped scenes against the structures they come from.
import { describe, expect, test } from 'vitest'
import { bondsOf } from '../src/engine/structures'
import { contacts, DOUBLE_BONDS, orient, parseKras } from '../src/scenes/lung-to-kras-g12c/structure'
import complex from '../src/scenes/lymph-node-tcr/complex.json'

describe('KRAS G12C, PDB 6OIM', () => {
  test('has the mutation, the drug, GDP and magnesium', () => {
    const k = parseKras()
    expect([k.ligand.length, k.gdp.length, k.mg.length]).toEqual([41, 28, 1])
    expect(k.protein.find((a) => a.i === 12)!.res).toBe('CYS')
  })
  test('turning it keeps every distance', () => {
    const a = parseKras(),
      b = orient(parseKras())
    expect(b.protein[0].p.distanceTo(b.ligand[7].p)).toBeCloseTo(a.protein[0].p.distanceTo(a.ligand[7].p), 6)
  })
  test('contacts have the deposited lengths', () => {
    const c = contacts(orient(parseKras()))
    expect(c.covalent.d).toBeCloseTo(1.81, 1)
    expect(c.hbonds[0].d).toBeCloseTo(2.77, 1)
    expect(c.hbonds[1].d).toBeCloseTo(3.16, 1)
    for (const h of c.hydrophobic) expect(h.d, h.label).toBeLessThan(4.3)
  })
  test('sotorasib has the right bonds', () => {
    const bonds = bondsOf(parseKras().ligand)
    expect(bonds.length).toBe(45)
    expect(bonds.filter(([a, b]) => DOUBLE_BONDS.has(`${a.name}-${b.name}`)).length).toBe(12)
  })
})

type Residue = { t: string; ca: number[]; a: number[][] }
describe('T cell receptor complex, PDB 7PHR and 3T0E', () => {
  const chains = complex.chains as unknown as Record<string, Residue[]>
  test('the two membranes are 13.8 nm apart', () =>
    expect(complex.DCmid - complex.Tmid - 4).toBeCloseTo(13.8, 0))
  test('CD4 stays outside the T cell membrane', () => {
    const outside = chains.cd4.filter((r) => r.t === 'E').map((r) => r.ca[1])
    expect(Math.min(...outside)).toBeGreaterThan(complex.Tmid + 1.8)
  })
  test('the peptide touches both the MHC and the receptor', () => {
    const gap = (A: string, B: string) => {
      let least = Infinity
      for (const a of chains[A])
        for (const p of a.a)
          for (const b of chains[B])
            for (const q of b.a) least = Math.min(least, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))
      return least
    }
    expect(gap('pep', 'mhcA')).toBeLessThan(0.45)
    expect(Math.min(gap('pep', 'tcrA'), gap('pep', 'tcrB'))).toBeLessThan(0.45)
  })
})
