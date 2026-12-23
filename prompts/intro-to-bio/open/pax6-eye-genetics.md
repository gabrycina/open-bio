---
slug: pax6-eye-genetics
title: The master switch for building an eye
chapter: heredity
summary: From an iris to one protein gripping DNA, and the fly gene that turned out to be its twin.
issue: 18
lectures: [13, 15, 17, 18, 28]
keywords: ["PAX6", "aniridia", "eyeless", "transcription factor", "development", "pedigree", "Drosophila", "homology"]
structures: ["6PAX"]
scales: [{"name": "Human eye", "size": "2.4 cm", "sizeMeters": 0.024}, {"name": "Developing eye", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "Sheet of cells", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Nucleus", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "PAX6 on DNA", "size": "4 nm", "sizeMeters": 4e-09}]
---

# The master switch for building an eye

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. From an iris to one protein gripping DNA, and the fly gene that turned out to be its twin.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Human eye | 2.4 cm | The front of an eye with the iris in detail, next to one without an iris. |
| Developing eye | 500 µm | An early embryo eye: a cup with the lens forming in front. |
| Sheet of cells | 50 µm | Cells glowing where the gene is on. |
| Nucleus | 6 µm | PAX6 proteins searching along DNA. |
| PAX6 on DNA | 4 nm | The paired domain from 6PAX lying along the grooves. |

**The moment.** Near the end something happens: one copy of the gene is switched off, half as much protein is made, and the iris fails to form. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6PAX](https://www.rcsb.org/structure/6PAX) | Crystal structure of the human pax-6 paired domain-dna complex reveals a general model for pax protein-dna interactions | Homo sapiens | 2.5 Å | [PubMed 10346815](https://pubmed.ncbi.nlm.nih.gov/10346815/) |

UniProt entries for the proteins in them:

- 6PAX: [P26367](https://www.uniprot.org/uniprotkb/P26367/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 13, Mendel and inheritance](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-13-genetics-22014rules-of-inheritance/):

- [ ] Sex-linked traits such as white eyes follow the X chromosome.

From [lecture 15, genetic screens and development](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-15-genetics-42014the-power-of-model-organisms-in-biological-discovery/):

- [ ] Fly mutants revealed body-pattern genes such as hedgehog and notch.
- [ ] Clock genes drive a daily rhythm.

From [lecture 17, PCR, sequencing and markers](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-17-genomes-and-dna-sequencing/):

- [ ] Repeats and single-base differences act as markers along the genome.
- [ ] Linkage to markers locates disease genes.

From [lecture 18, finding human genes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-18-snps-and-human-genetics/):

- [ ] A family tree and markers narrow a trait to a chromosome region.
- [ ] Reverse transcriptase makes cDNA, a copy of the genes a tissue uses.
- [ ] Losing one copy of PAX6 causes aniridia; its fly relative is eyeless.
- [ ] In situ hybridization shows where a gene is switched on.

From [lecture 28, fluorescent proteins](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-28-visualizing-life2014fluorescent-proteins/):

- [ ] Arrays compare which genes are on in two samples.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Aniridia usually comes from losing one of two copies, so half the amount is not enough.
- 6PAX shows only the paired domain, one part of the protein.
- The fly eye is built very differently. The shared part is the switch, not the eye.
- The iris forms late; do not show it in the early embryo.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/27-1-features-of-the-animal-kingdom

## How to build it

1. Run `npm run new-scene -- pax6-eye-genetics`. It copies the template to `src/scenes/pax6-eye-genetics/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- pax6-eye-genetics` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- pax6-eye-genetics 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- pax6-eye-genetics`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `pax6-eye-genetics` and chapter `heredity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
