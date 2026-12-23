// Places about signals, membranes, nerves and bacteria. Drawn in
// build/atlas/places/signals-and-nerves.ts.
import type { Source } from '../content/citations'
import type { Place, Shot, Sign } from './types'

const pdb = (id: string, locator = 'Coordinates'): Source => ({ type: 'pdb', id, locator }),
  doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })
interface Row {
  /** also the name of its drawing, unless `pack` says otherwise */
  id: string
  pack?: string
  name: string
  also: string[]
  in: string
  /** metres per unit; ångströms unless said */
  unit?: number
  radius: number
  shot: Shot
  rest?: number
  signs?: Sign[]
  about: string
  sources: Source[]
}
const ROWS: Row[] = [
  {
    id: 'nuclear-address',
    pack: 'address',
    name: 'Importin with an address',
    also: ['nuclear localization signal', 'NLS', 'importin alpha', 'SV40'],
    in: 'nucleus',
    radius: 56,
    shot: { height: 84, wide: 1.4 },
    about: 'Importin alpha, the reader of addresses, holding the seven letters that mean "nucleus".',
    sources: [pdb('1EJL')],
  },
  {
    id: 'prion',
    name: 'Prion protein, two shapes',
    also: ['PrP', 'mad cow disease', 'amyloid', 'misfolding', 'Creutzfeldt-Jakob'],
    in: 'cell',
    radius: 90,
    shot: { height: 104, wide: 1.8, at: [0, 2, 0] },
    about: 'The prion protein as it should be, and a stack of misfolded copies.',
    sources: [pdb('1QLX'), pdb('7LNA')],
  },
  {
    id: 'kinase-and-phosphatase',
    pack: 'phosphate',
    name: 'Kinase and phosphatase',
    also: ['insulin receptor', 'PTP1B', 'phosphorylation'],
    in: 'cell',
    radius: 70,
    shot: { height: 84, wide: 1.5, at: [2, 3, 0] },
    about: 'The working part of the insulin receptor, and the enzyme that switches it off again.',
    sources: [pdb('1IR3'), pdb('1G1H')],
  },
  {
    id: 'light-gated-channel',
    pack: 'light-gate',
    name: 'Channelrhodopsin',
    also: ['ChR2', 'optogenetics', 'retinal', 'algae'],
    in: 'membrane',
    radius: 62,
    shot: { height: 84, wide: 1.4 },
    about: 'A channel from an alga that opens when light hits it.',
    sources: [pdb('6EID')],
  },
  {
    id: 'adenylate-cyclase',
    pack: 'cyclase',
    name: 'Adenylate cyclase',
    also: ['adenylyl cyclase', 'cyclic AMP', 'cAMP', 'second messenger', 'G protein'],
    in: 'membrane',
    radius: 120,
    shot: { height: 202, wide: 1.4, at: [4, -20, 0] },
    rest: 1,
    about: 'An enzyme in the membrane that turns ATP into cyclic AMP when a G protein tells it to.',
    sources: [pdb('6R3Q')],
  },
  {
    id: 'two-ways-in',
    pack: 'through',
    name: 'Cortisol and adrenaline',
    also: ['steroid hormone', 'glucocorticoid receptor', 'surface receptor'],
    in: 'membrane',
    radius: 100,
    shot: { height: 150, wide: 1.4, at: [0, -20, 0] },
    rest: 1,
    about: 'Two hormones and their receptors: one inside the cell, one in its membrane.',
    sources: [pdb('4P6X'), pdb('4LDO')],
  },
  {
    id: 'pump-and-leak',
    pack: 'resting',
    name: 'Sodium pump and potassium channel',
    also: ['resting potential', 'Na,K-ATPase', 'TRAAK', 'K2P', 'ion gradient'],
    in: 'membrane',
    radius: 120,
    shot: { height: 190, wide: 1.4, at: [0, 4, 0] },
    rest: 0.3,
    about: 'The pump that trades sodium for potassium, next to a channel that lets potassium leak out.',
    sources: [pdb('3WGU'), pdb('3KDP'), pdb('3UM7')],
  },
  {
    id: 'sodium-channel',
    pack: 'sodium-gate',
    name: 'Voltage-gated sodium channel',
    also: ['action potential', 'NavAb', 'voltage sensor', 'depolarization'],
    in: 'membrane',
    radius: 78,
    shot: { height: 104, wide: 1.4 },
    rest: 1,
    about: 'A channel that feels the voltage across the membrane. This one is from a bacterium.',
    sources: [pdb('6P6W'), pdb('5VB8')],
  },
  {
    id: 'egf-receptor',
    pack: 'pair',
    name: 'EGF receptor',
    also: ['receptor tyrosine kinase', 'EGFR', 'RTK', 'growth factor', 'dimer'],
    in: 'membrane',
    radius: 170,
    shot: { height: 340, wide: 1.1, at: [0, 14, 0] },
    rest: 1,
    about: 'A receptor for a growth signal. It works only as a pair.',
    sources: [pdb('3NJP'), pdb('2M20'), pdb('2GS6')],
  },
  {
    id: 'penicillin-and-vancomycin',
    pack: 'wall-drugs',
    name: 'Penicillin and vancomycin',
    also: ['antibiotics', 'cell wall', 'penicillin-binding protein', 'transpeptidase', 'D-Ala-D-Ala'],
    in: 'sizes',
    radius: 78,
    shot: { height: 88, wide: 1.6 },
    about: 'Two antibiotics that stop bacteria from building their wall, each caught at work.',
    sources: [pdb('1PWC'), pdb('1FVM')],
  },
  {
    id: 'proteasome',
    pack: 'shredder',
    name: 'Proteasome',
    also: ['26S proteasome', 'ubiquitin', 'protein degradation'],
    in: 'cell',
    radius: 215,
    shot: { height: 470, wide: 1.1, at: [0, -6, 0] },
    rest: 0.55,
    about: 'The machine that takes tagged proteins apart. The front is cut away.',
    sources: [pdb('6MSE')],
  },
  {
    id: 'efflux-pump',
    pack: 'efflux',
    name: 'Efflux pump',
    also: ['AcrAB-TolC', 'antibiotic resistance', 'E. coli', 'multidrug resistance'],
    in: 'sizes',
    radius: 260,
    shot: { height: 440, wide: 1.1, at: [0, 46, 0] },
    rest: 0.6,
    about: 'A pump of E. coli that reaches through both of its membranes. The front is cut away.',
    sources: [pdb('5O66'), pdb('4DX5')],
  },
  {
    id: 'nuclear-pore',
    pack: 'pore',
    name: 'Nuclear pore',
    also: ['nuclear pore complex', 'NPC', 'importin', 'nuclear import', 'nuclear envelope'],
    in: 'nucleus',
    radius: 900,
    shot: { height: 1330, wide: 1.4, pitch: 0.24 },
    rest: 0.45,
    about: 'A gate in the wall of the nucleus, built from about a thousand proteins. The front is cut away.',
    sources: [pdb('7R5J'), pdb('1EJL'), pdb('1A49')],
  },
  {
    id: 'axon',
    pack: 'impulse',
    name: 'Signal in an axon',
    also: ['action potential', 'nerve impulse', 'refractory period', 'neuron'],
    in: 'sizes',
    unit: 1e-6,
    radius: 8,
    shot: { height: 4.4, wide: 1.5, yaw: 0.1, pitch: 0.12 },
    rest: 0.6,
    about: 'A short piece of a nerve fiber, cut open, while a signal passes.',
    sources: [
      doi(
        '10.1152/physrev.00024.2004',
        'Abstract: channels that have just been open cannot open again for a while',
      ),
    ],
  },
  {
    id: 'myelin',
    name: 'Myelin',
    also: ['multiple sclerosis', 'node of Ranvier', 'saltatory conduction', 'nerve insulation'],
    in: 'sizes',
    unit: 1e-6,
    radius: 26,
    shot: { height: 18, wide: 1.9, yaw: 0.06, pitch: 0.1 },
    rest: 0.55,
    about: 'Two nerve fibers in their sleeves. The lower one has lost a sleeve.',
    sources: [
      doi('10.1016/j.cub.2006.11.042', 'Abstract: sleeves of wrapped membrane with gaps between them'),
    ],
  },
  {
    id: 'synapse',
    name: 'Synapse',
    also: ['neurotransmitter', 'synaptic vesicle', 'synaptic cleft', 'calcium', 'exocytosis'],
    in: 'sizes',
    unit: 1e-9,
    radius: 120,
    shot: { height: 140, wide: 1.4, at: [0, 12, 0], pitch: 0.16, yaw: 0.08 },
    rest: 0.6,
    about: 'The narrow gap where one neuron passes its signal to the next.',
    sources: [
      { type: 'bionumbers', id: '102775', locator: 'Diameter of a synaptic vesicle: 41.6 nm' },
      { type: 'bionumbers', id: '108451', locator: 'Size of the synaptic cleft: 20 to 40 nm' },
    ],
  },
  {
    id: 'ribosome-on-the-er',
    pack: 'factory',
    name: 'Ribosome on the endoplasmic reticulum',
    also: ['ER', 'Sec61', 'translocon', 'secreted protein', 'signal sequence', 'rough ER'],
    in: 'cell',
    radius: 300,
    shot: { height: 440, wide: 1.25, at: [0, 66, 0] },
    rest: 0.6,
    about: 'A ribosome, cut open, that pushes a new protein through a membrane while making it.',
    sources: [pdb('3J7R', 'Coordinates of a ribosome on its channel, with a chain being made')],
  },
  {
    id: 'three-tags',
    pack: 'tags',
    name: 'K-Ras with three tags',
    also: ['farnesyl', 'lipid anchor', 'phosphorylation', 'ubiquitin', 'membrane anchor', 'KRAS'],
    in: 'membrane',
    radius: 160,
    shot: { height: 210, wide: 1.5, at: [0, -26, 0] },
    rest: 1,
    about: 'Three copies of one protein. Small tags decide whether it sits on the membrane.',
    sources: [pdb('2MSC', 'Coordinates of K-Ras tethered to a small disc of membrane'), pdb('1UBQ')],
  },
  {
    id: 'end-of-cyclin',
    pack: 'cyclin-end',
    name: 'The end of cyclin',
    also: ['APC/C', 'anaphase-promoting complex', 'cyclin B', 'CDK1', 'proteasome', 'exit from mitosis'],
    in: 'cell',
    radius: 340,
    shot: { height: 450, wide: 1.45, at: [16, -8, 0] },
    rest: 0.4,
    about: 'Cyclin is tagged by one machine and cut up by another. Its kinase stops.',
    sources: [
      pdb('6Q6H', 'Coordinates of APC/C with a cyclin'),
      pdb('4YC3', 'Coordinates of CDK1 with cyclin B1'),
      pdb('6MSE', 'Coordinates of the proteasome'),
      pdb('1UBQ'),
    ],
  },
]
/** Benches of one parent stand in a column beside it, on the other side from the older ones. */
export const signalsAndNerves = (parents: Place[]): Place[] => {
  const beside = new Map<string, number>()
  return ROWS.map(({ pack, unit = 1e-10, in: parent, ...row }) => {
    const up = parents.find((p) => p.id === parent)!,
      k = beside.get(parent) ?? 0
    beside.set(parent, k + 1)
    return {
      ...row,
      in: parent,
      at: [-up.radius * 3, up.radius * 0.4 * (k - 3), 0],
      unit,
      quiet: true,
      levels: [{ pack: `${pack ?? row.id}-0`, from: 0 }],
    }
  })
}
