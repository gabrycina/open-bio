import type { View } from '../types'

export const chromatinAndRnaProcessing: View[] = [
  {
    id: 'a-saddle-marks-the-start',
    topic: 'chromatin-and-rna-processing',
    idea: 'Transcription begins at a start site chosen by regulatory proteins',
    kind: 'place',
    title: 'A protein that bends DNA to mark the start',
    caption:
      'TATA-binding protein sits on the DNA like a saddle on a horse and bends it sharply. That marks a place where the copying of a gene can begin.',
    place: 'tata-binding-protein',
    notes: [
      { text: 'TATA-binding protein', at: [12, 17, 0], d: [150, -40], tone: '#23675b' },
      { text: 'DNA, bent', sub: 'reads TATAAAAG', at: [-3, -6, 0], d: [-215, -115] },
      { text: 'DNA goes on', at: [15, -21, 2], d: [110, -30], tone: '#2c3f86' },
    ],
    claims: [
      {
        id: 'tbp-needed',
        text: 'In cells with a nucleus, all three RNA polymerases need this protein to start in the right place.',
        basis: 'measured',
        sources: [{ type: 'doi', id: '10.1073/pnas.93.10.4862', locator: 'Abstract, first sentence' }],
      },
      {
        id: 'tbp-letters',
        text: 'The letters under the protein read TATAAAAG.',
        basis: 'measured',
        sources: [{ type: 'pdb', id: '1CDW', locator: 'Chain B, residues 5 to 12' }],
        look: { height: 40, at: [0, -6, 0], mark: [3.5, 0.5, -4.4] },
      },
      {
        id: 'tbp-bend',
        text: 'The two ends of this short DNA point more than 60 degrees away from each other. Straight DNA would show almost no angle.',
        basis: 'modelled',
        sources: [
          {
            type: 'pdb',
            id: '1CDW',
            locator: 'Coordinates: angle between the axes of the first and last four base pairs',
          },
        ],
      },
    ],
    simplified: [
      'The protein is drawn see-through so that the DNA stays in view',
      'Many more proteins gather here before copying starts. They are not shown',
      'Many genes have no TATA letters and are marked in other ways',
    ],
  },
]
