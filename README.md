<div align="center">

# Open Bio

**Biology, from organs down to atoms.**

An open introduction to biology in 3D. Every lesson is one unbroken zoom: you start at something you can see, and fall until you reach the molecule that explains it.

[**Open the site**](https://openbiology.vercel.app) &nbsp;&nbsp; [Build a lesson](CONTRIBUTING.md) &nbsp;&nbsp; [Check the biology](BIO_REVIEW.md)

[![Star Open Bio on GitHub](https://img.shields.io/github/stars/gabrycina/open-bio?style=social)](https://github.com/gabrycina/open-bio)
[![CI](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-3a2f8f)](LICENSE)

</div>

[![Zoom from a human lung to a cancer drug in its protein](docs/lung-to-kras-g12c.webp)](https://openbiology.vercel.app/scene/lung-to-kras-g12c)

*From a lung tumor to the drug that stops it: 10 cm to 5 Å. The protein is the real structure, [6OIM](https://www.rcsb.org/structure/6OIM).*

[![Zoom from a lymph node to a T cell receptor](docs/lymph-node-tcr.webp)](https://openbiology.vercel.app/scene/lymph-node-tcr)

*How a T cell recognizes a threat: 1 cm to 10 nm, ending on [7PHR](https://www.rcsb.org/structure/7PHR).*

## What makes it different

- **One camera move.** Scroll, drag or press play. The ruler always shows the true size.
- **Real molecules.** Proteins come from the Protein Data Bank, not from an artist's guess.
- **A source for every claim.** Press Sources in any lesson to see the paper and the exact place in it.
- **Checked in the open.** Lessons start as community drafts. Experts check them one fact at a time, and their names appear next to what they checked. No lesson has been checked yet: [be the first](BIO_REVIEW.md).

## Build a lesson

Two lessons are done and 42 are waiting. Each one has a finished prompt with the story, the measured structures, the ideas it must teach and the facts that are easy to get wrong. One lesson is one folder, one pull request and one contributor.

1. Pick a lesson below and comment "I'm taking this" on its issue.
2. Give the prompt to a strong coding agent, or build it by hand. We recommend Claude Opus 5.6, GPT-6.3 Astra or an equivalent: [why it matters](prompts/intro-to-bio/MODEL_GUIDE.md).
3. Look hard at the pictures, fix what is wrong, and open a pull request that meets the [rubric](prompts/intro-to-bio/RUBRIC.md).

<!-- open -->
<!-- /open -->

## Run it

You need Node 24 or newer.

```bash
git clone https://github.com/gabrycina/open-bio && cd open-bio
npm install
npm run dev
```

`npm run new-scene -- my-scene` gives you a small working scene to change. [AGENTS.md](AGENTS.md) explains how scenes work, for people and for coding agents.

## Where the course comes from

The lessons cover every idea we noted across the lectures of a university introductory biology course, [MIT 7.016](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/), plus a few beyond it. [`curriculum/mit-7016-map.json`](curriculum/mit-7016-map.json) lists which lesson covers which idea and links to the moment in the lecture. All words here are our own, and Open Bio is not connected to MIT.

If you want something else, these are excellent: [PDB-101](https://pdb101.rcsb.org) for molecules of the month, [PhET](https://phet.colorado.edu) for simulations, [Allen Cell Explorer](https://www.allencell.org) for real cells under the microscope.

## License

The code and the lessons are [MIT](LICENSE). Structures from the Protein Data Bank are CC0. The typeface is Mona Sans, under the Open Font License.
