---
slug: dna-double-helix-chromatin
title: Two meters of DNA in one tiny nucleus
chapter: molecules
summary: Unpack a chromosome loop by loop until you reach the base pairs that carry the code.
issue: 2
lectures: [2, 6, 7, 9, 27]
keywords: ["double helix", "base pair", "Watson Crick", "histone", "nucleosome", "chromatin", "Chargaff", "major groove"]
structures: ["1BNA", "1KX5", "1AOI"]
scales: [{"name": "Cell nucleus", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "Chromatin", "size": "200 nm", "sizeMeters": 2e-07}, {"name": "Nucleosome", "size": "11 nm", "sizeMeters": 1.1e-08}, {"name": "Double helix", "size": "2 nm", "sizeMeters": 2e-09}, {"name": "Base pair", "size": "1 nm", "sizeMeters": 1e-09}]
---

# Two meters of DNA in one tiny nucleus

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Unpack a chromosome loop by loop until you reach the base pairs that carry the code.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Cell nucleus | 6 µm | A round nucleus with chromosomes in separate, tangled territories. |
| Chromatin | 200 nm | Loose, irregular chains of beads, denser near the edge. |
| Nucleosome | 11 nm | DNA wrapped about 1.65 turns around eight histones, from 1KX5, with tails reaching out. |
| Double helix | 2 nm | B-DNA from 1BNA with the wide and narrow grooves clearly different. |
| Base pair | 1 nm | One A-T pair with two hydrogen bonds and one G-C pair with three. |

**The moment.** Near the end something happens: a histone tail is modified, its grip on the DNA loosens, and a stretch of helix opens up. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1BNA](https://www.rcsb.org/structure/1BNA) | Structure of a b-dna dodecamer. conformation and dynamics | synthetic | 1.9 Å | [doi:10.1073/pnas.78.4.2179](https://doi.org/10.1073/pnas.78.4.2179) |
| [1KX5](https://www.rcsb.org/structure/1KX5) | X-Ray Structure of the Nucleosome Core Particle, NCP147, at 1.9 A Resolution | Xenopus laevis, Homo sapiens | 1.94 Å | [doi:10.1016/S0022-2836(02)00386-8](https://doi.org/10.1016/S0022-2836(02)00386-8) |
| [1AOI](https://www.rcsb.org/structure/1AOI) | Complex between nucleosome core particle (h3,h4,h2a,h2b) and 146 bp long dna fragment | Xenopus laevis | 2.8 Å | [doi:10.1038/38444](https://doi.org/10.1038/38444) |

UniProt entries for the proteins in them:

- 1KX5: [P02281](https://www.uniprot.org/uniprotkb/P02281/entry), [P06897](https://www.uniprot.org/uniprotkb/P06897/entry), [P62799](https://www.uniprot.org/uniprotkb/P62799/entry), [P84233](https://www.uniprot.org/uniprotkb/P84233/entry)
- 1AOI: [P02281](https://www.uniprot.org/uniprotkb/P02281/entry), [P02302](https://www.uniprot.org/uniprotkb/P02302/entry), [P06897](https://www.uniprot.org/uniprotkb/P06897/entry), [P62799](https://www.uniprot.org/uniprotkb/P62799/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 2, chemical bonds, lipids and membranes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-2-chemical-bonding-and-molecular-interactions-lipids-and-membranes/):

- [ ] Covalent bonds are strong; hydrogen bonds, charge and packing forces are weak but add up.

From [lecture 6, nucleic acids](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-6-nucleic-acids/):

- [ ] A nucleotide is a sugar, a phosphate and a base.
- [ ] Strands run antiparallel, 5' to 3'.
- [ ] A pairs with T and G pairs with C, which explains Chargaff's ratios.
- [ ] X-ray diffraction data revealed the double helix.
- [ ] RNA uses ribose and uracil and can fold on itself.

From [lecture 7, replication](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-7-replication/):

- [ ] Meters of DNA fit in a nucleus by wrapping on proteins.

From [lecture 9, chromatin and rna processing](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-9-chromatin-remodeling-and-splicing/):

- [ ] Histone charge and modification control how open chromatin is.

From [lecture 27, fluorescence](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-27-visualizing-life2014dyes-and-stains/):

- [ ] DAPI and ethidium bind DNA in different ways.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The helix is right-handed. Check this in the final frames.
- The two strands run in opposite directions.
- Chromatin in living cells is irregular. Do not draw a neat 30 nm fiber as fact.
- Bases are flat and stacked, about 3.4 Å apart.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/14-2-dna-structure-and-sequencing

## How to build it

1. Run `npm run new-scene -- dna-double-helix-chromatin`. It copies the template to `src/scenes/dna-double-helix-chromatin/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- dna-double-helix-chromatin` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- dna-double-helix-chromatin 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- dna-double-helix-chromatin`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `dna-double-helix-chromatin` and chapter `molecules`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
