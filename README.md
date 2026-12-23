<div align="center">

# Open Bio

**An open atlas of biology.**

Like an online map, but of living things. Search for a cell, a molecule or an idea, and the camera flies there. Every claim links to the exact place in its source, and experts can check it right inside the picture.

[**Open the map**](https://openbiology.vercel.app) &nbsp;&nbsp; [Check the biology](BIO_REVIEW.md) &nbsp;&nbsp; [How it works](AGENTS.md)

[![CI](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-0a0a0a)](LICENSE)

</div>

[![A tour of the map: from a whole cell down to the atoms of its DNA and back, then a story of how the cell swallows something](docs/map.webp)](https://openbiology.vercel.app)

## What is on it

All 173 ideas of the first list are drawn, from chemical bonds to antibodies, HIV drugs and CRISPR. None has been checked by an expert yet, and that is the help we need most: the site shows what is checked and what is waiting.

- **One world, true sizes.** The base pair sits in the helix, the helix in the chromatin, the chromatin in the nucleus. A bar in the corner always shows the scale.
- **Each idea in the form it needs.** Some are places to look around, some play like a short film you can drag through, some put things side by side, some are data.
- **Real molecules.** Proteins, DNA and RNA come from the Protein Data Bank.
- **Honest about itself.** Each idea lists its sources, what was measured, and what the picture simplifies.
- **Map and satellite.** The map opens with clear shapes and names. Press Satellite in the corner for the same place in film quality, with real light and shadow.
- **Checked in the open.** Press Review anywhere. Nothing on the map has been checked by an expert yet: [be the first](BIO_REVIEW.md).

Two longer zooms made before the map are still here: [lung to KRAS G12C](https://openbiology.vercel.app/scene/lung-to-kras-g12c) and [lymph node to T cell receptor](https://openbiology.vercel.app/scene/lymph-node-tcr).

If you like where this is going, a star helps other people find it.

## Contributing

Most of the map is still empty. Pick any idea marked "Draw it" in [the topics](https://openbiology.vercel.app/topics), check a fact you know well, or report what looks wrong. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it

You need Node 24 or newer.

```bash
git clone https://github.com/gabrycina/open-bio && cd open-bio
npm install
npm run dev
```

## Where the topics come from

The list of topics and ideas began as our own notes on [MIT 7.016, Introductory Biology](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/). It is kept in [`curriculum/mit-7016-map.json`](curriculum/mit-7016-map.json). Open Bio is not connected to MIT.

If you want something else, these are excellent: [PDB-101](https://pdb101.rcsb.org) for molecules of the month, [PhET](https://phet.colorado.edu) for simulations, [Allen Cell Explorer](https://www.allencell.org) for real cells under the microscope.

## License

The code and the drawings are [MIT](LICENSE). Structures from the Protein Data Bank are CC0. The typeface is Mona Sans, under the Open Font License.
