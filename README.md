<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
  <img src="docs/logo.svg" width="56" alt="">
</picture>

# Open Bio

**Zoom from a living cell down to its atoms, right in your browser.**

A free, open atlas of biology in 3D. Nothing to install, no account.

### [openbiology.vercel.app](https://openbiology.vercel.app)

[Open the map](https://openbiology.vercel.app/map) &nbsp;&nbsp; [Check a fact](BIO_REVIEW.md) &nbsp;&nbsp; [Contribute](CONTRIBUTING.md) &nbsp;&nbsp; [How it works](AGENTS.md)

</div>

[![The camera flies from a whole animal cell into its nucleus, down to chromatin, a nucleosome and the atoms of the DNA double helix, and back out](docs/zoom.webp)](https://openbiology.vercel.app)

One connected world, everything at its true size: the DNA sits in the chromatin, the chromatin in the nucleus, the nucleus in the cell.

## See how life works

58 ideas play like a short film. Stop one, drag it back, turn it around. Click any of these to try it.

<p align="center">
  <a href="https://openbiology.vercel.app/idea/a-motor-that-walks"><img src="docs/a-motor-that-walks.webp" width="32%" alt="A motor protein walks along a track, carrying a bubble of cargo"></a>
  <a href="https://openbiology.vercel.app/idea/one-cell-becomes-two"><img src="docs/one-cell-becomes-two.webp" width="32%" alt="A cell lines up its chromosomes, pulls them apart and becomes two cells"></a>
  <a href="https://openbiology.vercel.app/idea/across-the-gap"><img src="docs/across-the-gap.webp" width="32%" alt="A nerve cell releases its messenger into the gap to the next cell"></a>
  <a href="https://openbiology.vercel.app/idea/the-cell-swallows"><img src="docs/the-cell-swallows.webp" width="32%" alt="A cell membrane folds inward and swallows cargo from outside"></a>
  <a href="https://openbiology.vercel.app/idea/from-start-to-stop"><img src="docs/from-start-to-stop.webp" width="32%" alt="A ribosome reads a message from start to stop and builds a protein"></a>
  <a href="https://openbiology.vercel.app/idea/a-stolen-coat"><img src="docs/a-stolen-coat.webp" width="32%" alt="A virus buds out of a cell, wrapped in a piece of the cell's membrane"></a>
</p>

## Find anything

173 ideas in 35 topics, from chemical bonds to CRISPR and cancer drugs. Pick a topic, or search and fly there.

[![Opening the topic DNA replication, stepping through two ideas, then searching for antibody and flying to it](docs/explore.webp)](https://openbiology.vercel.app)

## Real molecules

Drawn from 110 structures in the [Protein Data Bank](https://www.rcsb.org), the archive where scientists publish the shapes they measure.

<table>
  <tr>
    <td width="25%"><a href="https://openbiology.vercel.app/idea/guide-finds-cas9-cuts"><img src="src/atlas/thumbs/cas9.webp" alt="Cas9 holding its guide and a strand of DNA"></a><br><b>Cas9</b><br>cuts DNA where a guide tells it to</td>
    <td width="25%"><a href="https://openbiology.vercel.app/idea/four-chains-variable-tips"><img src="src/atlas/thumbs/antibody.webp" alt="An antibody"></a><br><b>Antibody</b><br>grips one target and no other</td>
    <td width="25%"><a href="https://openbiology.vercel.app/idea/the-gate-of-the-nucleus"><img src="src/atlas/thumbs/nuclear-pore.webp" alt="A nuclear pore"></a><br><b>Nuclear pore</b><br>checks what enters the nucleus</td>
    <td width="25%"><a href="https://openbiology.vercel.app/idea/an-antibody-against-her2"><img src="src/atlas/thumbs/her2.webp" alt="The drug trastuzumab bound to HER2"></a><br><b>HER2 and its drug</b><br>a breast cancer treatment at work</td>
  </tr>
  <tr>
    <td><a href="https://openbiology.vercel.app/idea/shapes-anyone-can-use"><img src="src/atlas/thumbs/hemoglobin.webp" alt="Hemoglobin"></a><br><b>Hemoglobin</b><br>carries oxygen in your blood</td>
    <td><a href="https://openbiology.vercel.app/idea/blue-in-green-out"><img src="src/atlas/thumbs/green-fluorescent-protein.webp" alt="Green fluorescent protein"></a><br><b>Green fluorescent protein</b><br>the jellyfish lamp of every lab</td>
    <td><a href="https://openbiology.vercel.app/idea/tagged-and-taken-apart"><img src="src/atlas/thumbs/proteasome.webp" alt="A proteasome"></a><br><b>Proteasome</b><br>shreds proteins the cell is done with</td>
    <td><a href="https://openbiology.vercel.app/place/hiv-protease"><img src="src/atlas/thumbs/hiv-protease.webp" alt="HIV protease with a drug in its center"></a><br><b>HIV protease</b><br>jammed by a drug in its center</td>
  </tr>
</table>

## Every fact shows its source

Each of the 475 facts links to the exact place in a paper or database that backs it, and each idea says what its picture simplifies. Then experts check them, one at a time, right on the map.

[![Checking the idea about the walking motor: a question at a time, each with its source and a numbered pin on the drawing](docs/review.webp)](https://openbiology.vercel.app/idea/a-motor-that-walks?review)

**No expert has checked anything yet.** If you work in biology or medicine, [check one](https://openbiology.vercel.app/map?review). One answer already helps, and your name appears next to it.

## Help build it

Open Bio wants to be made by many people. You do not have to be an expert, or a programmer.

- **You know biology:** [check a fact](https://openbiology.vercel.app/map?review), or say what a picture gets wrong.
- **You write code or draw:** take one of the [open issues](https://github.com/gabrycina/open-bio/issues). [CONTRIBUTING.md](CONTRIBUTING.md) shows how, and coding agents are welcome.
- **You have a minute:** star the repo. It is how the people above find it.

<details>
<summary><b>Run it on your computer</b></summary>

You need Node 24 or newer.

```bash
git clone https://github.com/gabrycina/open-bio && cd open-bio
npm install
npm run dev
```

It is React, TypeScript and three.js. The drawings are made ahead of time by code in `build/`, so opening a place is only a small download. The map runs beside the page in a worker and draws nothing while nothing moves. [AGENTS.md](AGENTS.md) explains the rest.

</details>

<details>
<summary><b>Where the topics come from, and other atlases we like</b></summary>

The list of topics began as our own notes on [MIT 7.016, Introductory Biology](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/) and is kept in [`curriculum/mit-7016-map.json`](curriculum/mit-7016-map.json). Open Bio is not connected to MIT.

If you want something else: [PDB-101](https://pdb101.rcsb.org) has a molecule of the month, [PhET](https://phet.colorado.edu) has simulations, and the [Allen Cell Explorer](https://www.allencell.org) shows real cells under the microscope.

Two longer zooms made before the map are still here: [lung to KRAS G12C](https://openbiology.vercel.app/scene/lung-to-kras-g12c) and [lymph node to T cell receptor](https://openbiology.vercel.app/scene/lymph-node-tcr).

</details>

## License

Code and drawings are [MIT](LICENSE): use them in your class, your talk or your own project. Structures from the Protein Data Bank are CC0. The typeface is Mona Sans, under the Open Font License.
