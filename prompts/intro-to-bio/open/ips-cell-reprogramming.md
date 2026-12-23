---
slug: ips-cell-reprogramming
title: Turning back the clock of a cell
chapter: cancer
summary: Take a skin cell, add four proteins, and watch it forget what it was.
issue: 32
lectures: [35]
keywords: ["stem cell", "iPS cell", "Yamanaka", "OCT4", "SOX2", "pluripotent", "nuclear transfer", "Gurdon", "reprogramming"]
structures: ["6T90"]
scales: [{"name": "Skin", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Fibroblast to colony", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Nucleus", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "Closed chromatin", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "OCT4 and SOX2 on a nucleosome", "size": "11 nm", "sizeMeters": 1.1e-08}]
---

# Turning back the clock of a cell

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Take a skin cell, add four proteins, and watch it forget what it was.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Skin | 1 mm | A cross-section of skin with fibroblasts in the deeper layer. |
| Fibroblast to colony | 50 µm | A long thin cell beside a tight round colony of stem cells. |
| Nucleus | 6 µm | Packed regions slowly opening. |
| Closed chromatin | 50 nm | Nucleosomes close together with one factor searching. |
| OCT4 and SOX2 on a nucleosome | 11 nm | The two proteins from 6T90 prying DNA from its spool. |

**The moment.** Near the end something happens: the factors bind closed DNA, it loosens, and silent genes switch on. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6T90](https://www.rcsb.org/structure/6T90) | OCT4-SOX2-bound nucleosome - SHL-6 | Homo sapiens, Aequorea victoria, synthetic construct | 3.05 Å | [doi:10.1126/science.abb0074](https://doi.org/10.1126/science.abb0074) |

UniProt entries for the proteins in them:

- 6T90: [P04908](https://www.uniprot.org/uniprotkb/P04908/entry), [P06899](https://www.uniprot.org/uniprotkb/P06899/entry), [P42212](https://www.uniprot.org/uniprotkb/P42212/entry), [P48431](https://www.uniprot.org/uniprotkb/P48431/entry), [P62805](https://www.uniprot.org/uniprotkb/P62805/entry), [P68431](https://www.uniprot.org/uniprotkb/P68431/entry), [Q01860](https://www.uniprot.org/uniprotkb/Q01860/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 35, reprogramming cells](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-35-human-cloning-and-embryonic-stem-cells/):

- [ ] Early embryo cells can form every tissue.
- [ ] Nuclear transfer showed that adult cells keep the full genome.
- [ ] A few transcription factors turn an adult cell back into a stem cell.
- [ ] Reprogrammed cells can be made from a patient.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The four factors are OCT4, SOX2, KLF4 and MYC. 6T90 shows the first two.
- Reprogramming takes weeks and only a small share of cells makes it.
- The DNA sequence does not change; which genes are open does.
- An iPS cell is not an embryo.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/16-3-eukaryotic-epigenetic-gene-regulation

## How to build it

1. Run `npm run new-scene -- ips-cell-reprogramming`. It copies the template to `src/scenes/ips-cell-reprogramming/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- ips-cell-reprogramming` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- ips-cell-reprogramming 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- ips-cell-reprogramming`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `ips-cell-reprogramming` and chapter `cancer`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
