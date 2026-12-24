import type { Source } from '../../content/citations'
import type { View } from '../types'

const doi = (id: string, locator: string): Source => ({ type: 'doi', id, locator })

export const nerves: View[] = [
  {
    id: 'one-way-only',
    topic: 'neurons-and-action-potentials',
    idea: 'The signal travels one way along the axon',
    kind: 'process',
    title: 'Action potentials and the refractory period',
    caption:
      'A signal runs along an axon. In yellow, channels are open and sodium comes in. Behind it, in gray, they cannot open again for a moment. So it can only go forward.',
    place: 'axon',
    story: { seconds: 9 },
    notes: [
      {
        text: 'Signal',
        sub: 'channels open',
        at: [-4.8, 1, 0],
        to: [2.7, 1, 0],
        d: [40, -90],
        tone: '#96700a',
      },
      {
        text: 'Cannot open yet',
        at: [-6.4, -0.95, 0],
        to: [1.1, -0.95, 0],
        d: [-60, 100],
        when: [0.44, 2],
        tone: '#5b6070',
      },
      { text: 'Ready', at: [1.8, -0.9, 0], d: [30, 110], when: [-1, 0.55], tone: '#5b3a7a' },
      { text: 'Sodium', at: [2.4, 1.25, 0], d: [70, -70], when: [-1, 0.55], tone: '#4a4590' },
    ],
    claims: [
      {
        id: 'channels-need-rest',
        text: 'A sodium channel that was just open cannot open again for a time, often some thousandths of a second.',
        basis: 'measured',
        sources: [
          doi(
            '10.1152/physrev.00024.2004',
            'Abstract: "leaves the channel refractory, i.e., unable to open again for a period of time"',
          ),
        ],
        look: { story: 0.6, mark: [-1.4, 0, -0.9] },
      },
      {
        id: 'signals-erase',
        text: 'When two signals meet head on, both end. Neither can run on where the other one has just been.',
        basis: 'measured',
        sources: [
          doi(
            '10.1103/PhysRevE.92.032707',
            'Abstract: "colliding action potentials do not pass each other; they are reciprocally annihilated"',
          ),
        ],
      },
    ],
    simplified: [
      'Drawn by hand. The axon is about two thousandths of a millimeter thick, and its front half is cut away',
      'A real signal is far longer than the piece shown: the yellow and gray bands are strongly shortened',
      'Channels and ions are drawn much too large and too few. Potassium, which ends the signal, is not shown',
    ],
  },
  {
    id: 'myelin-makes-it-jump',
    topic: 'neurons-and-action-potentials',
    idea: 'Myelin speeds the signal; losing it causes multiple sclerosis',
    kind: 'comparison',
    title: 'Myelin and saltatory conduction',
    caption:
      'Two nerve fibers in sleeves of myelin. The signal jumps from gap to gap. Below, one sleeve is lost, as in multiple sclerosis, and the signal crawls.',
    place: 'myelin',
    story: { seconds: 12 },
    notes: [
      { text: 'Myelin', sub: 'many layers of membrane', at: [8.8, 5.2, 0.6], d: [30, -80], tone: '#96700a' },
      { text: 'Gap', sub: 'the signal jumps here', at: [-4.4, 4.4, 0.4], d: [-40, -110], tone: '#5b3a7a' },
      { text: 'Sleeve lost', at: [2.6, -4.4, 0.4], d: [20, 110], tone: '#a02c2a' },
    ],
    claims: [
      {
        id: 'myelin-jumps',
        text: 'Myelin is membrane wrapped many times around the axon. The signal is renewed only at the gaps between the sleeves.',
        basis: 'measured',
        sources: [doi('10.1016/j.cub.2006.11.042', 'Abstract, on "nodal" loci and "saltatory" conduction')],
        look: { story: 0.16, height: 12, at: [4.4, 3.4, 0], mark: [8.8, 5.2, 0.6] },
      },
      {
        id: 'bare-twenty-times',
        text: 'On stretches without their myelin, signals ran at 1 to 2 meters a second: 20 to 40 times slower than normal.',
        basis: 'measured',
        sources: [
          doi(
            '10.1113/jphysiol.1978.sp012384',
            'Abstract, point 6: "1.1-2.3 m/sec or roughly 1/20th-1/40th"',
          ),
        ],
        look: { story: 0.5, height: 12, at: [0, -3.4, 0], mark: [0, -2.4, 0.6] },
      },
      {
        id: 'sclerosis-myelin',
        text: 'In multiple sclerosis, cells of the immune system damage myelin and axons in the brain and spinal cord.',
        basis: 'measured',
        sources: [doi('10.1016/S0140-6736(08)61620-7', 'Abstract, first sentence')],
      },
    ],
    simplified: [
      'Drawn by hand. Real sleeves are far longer than shown, and have many more layers',
      'The race uses the factor of 20. In many damaged fibers the signal does not crawl but stops',
      'The front of one sleeve is cut away to show the layers',
    ],
  },
  {
    id: 'across-the-gap',
    topic: 'neurons-and-action-potentials',
    idea: 'Calcium entry makes vesicles release neurotransmitter',
    kind: 'process',
    title: 'Synaptic transmission',
    caption:
      'A signal arrives and opens channels for calcium, in green. Calcium makes a vesicle open. Its neurotransmitter, in yellow, is released and binds to the next neuron.',
    place: 'synapse',
    story: { seconds: 12 },
    notes: [
      { text: 'Calcium', at: [50, -11, 8], d: [170, 30], when: [-1, 0.07], tone: '#2f6b48' },
      {
        text: 'Calcium',
        sub: 'now inside',
        at: [44, 20, 14],
        d: [170, -28],
        when: [0.4, 0.62],
        tone: '#2f6b48',
      },
      {
        text: 'Vesicle',
        sub: 'full of neurotransmitter',
        at: [0, 42, 0],
        d: [-130, -130],
        when: [-1, 0.7],
        tone: '#a5432c',
      },
      { text: 'Receptors', sub: 'of the next neuron', at: [-44, -33, 2], d: [-70, 90], tone: '#2b56a0' },
      { text: 'Neurotransmitter', at: [58, -14, 8], d: [170, 40], when: [0.88, 2], tone: '#96700a' },
    ],
    claims: [
      {
        id: 'calcium-triggers',
        text: 'Calcium that enters the nerve ending makes vesicles release neurotransmitter in less than a thousandth of a second.',
        basis: 'measured',
        sources: [doi('10.1016/j.neuron.2013.10.022', 'Abstract, first sentence')],
        look: { story: 0.45, mark: [0, 4, 4] },
      },
      {
        id: 'channels-next-door',
        text: 'Calcium channels are held right beside the vesicles that are ready, so the way is short.',
        basis: 'measured',
        sources: [
          doi(
            '10.1016/j.neuron.2013.10.022',
            'Abstract, on RIM proteins that "recruit Ca(2+) channels to active zones"',
          ),
        ],
        look: { story: 0.25, mark: [34, 6, 4] },
      },
      {
        id: 'synapse-sizes',
        text: 'The vesicle is about 42 nanometers wide, and the gap between the neurons 20 to 40.',
        basis: 'measured',
        sources: [
          { type: 'bionumbers', id: '102775', locator: 'Diameter of a synaptic vesicle, rat: 41.6 ± 8.4 nm' },
          { type: 'bionumbers', id: '108451', locator: 'Size of synaptic cleft: 20 to 40 nm' },
        ],
        look: { story: 0, mark: [0, 42, 0] },
      },
    ],
    simplified: [
      'Drawn by hand at true sizes. The front half is cut away, and only one vesicle is shown open',
      'The proteins that hold the vesicle and pull the membranes together are left out',
      'A real vesicle holds many more neurotransmitter molecules, and they are smaller',
    ],
  },
]
