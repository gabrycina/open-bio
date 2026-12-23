---
slug: gfp-fluorescence-imaging
title: The jellyfish light that shows cells at work
chapter: tools
summary: Follow a green glow from a jellyfish to the three amino acids that make it.
issue: 42
lectures: [3, 27, 28, 29]
keywords: ["GFP", "fluorescence", "microscopy", "jellyfish", "chromophore", "DAPI", "super-resolution", "diffraction limit"]
structures: ["1EMA", "1D30"]
scales: [{"name": "Jellyfish", "size": "10 cm", "sizeMeters": 0.1}, {"name": "Glowing worm", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Cell with two colors", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "GFP barrel", "size": "4.2 nm", "sizeMeters": 4.2e-09}, {"name": "Glowing core", "size": "1 nm", "sizeMeters": 1e-09}]
---

# The jellyfish light that shows cells at work

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow a green glow from a jellyfish to the three amino acids that make it.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Jellyfish | 10 cm | Aequorea with a ring of green points on its rim. |
| Glowing worm | 1 mm | A worm with a few green nerve cells. |
| Cell with two colors | 20 µm | Green on one protein, blue on DNA. |
| GFP barrel | 4.2 nm | The can-shaped protein from 1EMA. |
| Glowing core | 1 nm | Three joined amino acids at the center. |

**The moment.** Near the end something happens: blue light goes in, green light comes out, and the image sharpens as single molecules are placed one by one. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1EMA](https://www.rcsb.org/structure/1EMA) | Green fluorescent protein from aequorea victoria | Aequorea victoria | 1.9 Å | [PubMed 8703075](https://pubmed.ncbi.nlm.nih.gov/8703075/) |
| [1D30](https://www.rcsb.org/structure/1D30) | The structure of dapi bound to dna | synthetic | 2.4 Å | [PubMed 2627296](https://pubmed.ncbi.nlm.nih.gov/2627296/) |

UniProt entries for the proteins in them:

- 1EMA: [P42212](https://www.uniprot.org/uniprotkb/P42212/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 3, amino acids, peptides and proteins](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-3-structures-of-amino-acids-peptides-and-proteins/):

- [ ] Helices and sheets are held by backbone hydrogen bonds.

From [lecture 27, fluorescence](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-27-visualizing-life2014dyes-and-stains/):

- [ ] Fluorescent dyes absorb short wavelengths and emit longer ones.
- [ ] DAPI and ethidium bind DNA in different ways.
- [ ] Labeled antibodies show where a protein is.

From [lecture 28, fluorescent proteins](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-28-visualizing-life2014fluorescent-proteins/):

- [ ] GFP builds its own glowing center from three of its amino acids.
- [ ] Fusing GFP to a protein shows it in living cells.
- [ ] Arrays compare which genes are on in two samples.

From [lecture 29, microscopy](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-29-cell-imaging-techniques/):

- [ ] Diffraction limits a light microscope to about 200 nm.
- [ ] Super-resolution finds single molecules one at a time.
- [ ] Electron microscopy sees finer detail in fixed samples.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- 1EMA is the S65T mutant, so its core is threonine, tyrosine, glycine. In the wild type the first is serine.
- The light that comes out has a longer wavelength than the light that goes in.
- The barrel makes its own glowing core. It needs oxygen but no helper enzyme.
- In 1D30 DAPI lies in the narrow groove of DNA; ethidium slides between bases.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/4-1-studying-cells
- https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis

## How to build it

1. Run `npm run new-scene -- gfp-fluorescence-imaging`. It copies the template to `src/scenes/gfp-fluorescence-imaging/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- gfp-fluorescence-imaging` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- gfp-fluorescence-imaging 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- gfp-fluorescence-imaging`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `gfp-fluorescence-imaging` and chapter `tools`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
