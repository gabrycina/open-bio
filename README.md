<div align="center">

# Open Bio

**One connected picture of biology.**

Like an online map, but of living things. Search for a cell, a molecule or an idea, and the camera flies there. Every claim links to the exact place in its source, and experts can check it right inside the picture.

[**Open the map**](https://openbiology.vercel.app) &nbsp;&nbsp; [Check the biology](BIO_REVIEW.md) &nbsp;&nbsp; [How it works](AGENTS.md)

[![Star Open Bio on GitHub](https://img.shields.io/github/stars/gabrycina/open-bio?style=social)](https://github.com/gabrycina/open-bio)
[![CI](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-3a2f8f)](LICENSE)

</div>

[![The map, showing an animal cell with places you can fly to](docs/map.webp)](https://openbiology.vercel.app)

## What is on it

It follows the lectures of a university introductory biology course. Three of the 35 lectures are drawn so far: chemical bonds and lipids, nucleic acids, and cells and their parts. The other ideas are listed on the site, marked as not drawn yet.

- **One world, true sizes.** The base pair sits in the helix, the helix in the chromatin, the chromatin in the nucleus. A bar in the corner always shows the scale.
- **Each idea in the form it needs.** Some are places to look around, some play like a short film you can drag through, some put things side by side, some are data.
- **Real molecules.** Proteins, DNA and RNA come from the Protein Data Bank.
- **Honest about itself.** Each idea lists its sources, what was measured, and what the picture simplifies.
- **Simple first.** The map opens with clear shapes and names. Press Detailed in the corner to see the crowded cell.
- **Checked in the open.** Press Review anywhere. Nothing on the map has been checked by an expert yet: [be the first](BIO_REVIEW.md).

Two longer zooms made before the map are still here: [lung to KRAS G12C](https://openbiology.vercel.app/scene/lung-to-kras-g12c) and [lymph node to T cell receptor](https://openbiology.vercel.app/scene/lymph-node-tcr).

## Contributing

**New lessons are on hold.** The project is moving from separate zooms to this one map, and a scene started today would have to be redone. Checking facts and reporting problems are welcome now. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it

You need Node 24 or newer.

```bash
git clone https://github.com/gabrycina/open-bio && cd open-bio
npm install
npm run dev
```

## Where the course comes from

The ideas are those we noted across the lectures of [MIT 7.016](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/), in our own words. [`curriculum/mit-7016-map.json`](curriculum/mit-7016-map.json) lists all 173 with the moment in the recording. Open Bio is not connected to MIT.

If you want something else, these are excellent: [PDB-101](https://pdb101.rcsb.org) for molecules of the month, [PhET](https://phet.colorado.edu) for simulations, [Allen Cell Explorer](https://www.allencell.org) for real cells under the microscope.

## License

The code and the drawings are [MIT](LICENSE). Structures from the Protein Data Bank are CC0. The typeface is Mona Sans, under the Open Font License.
