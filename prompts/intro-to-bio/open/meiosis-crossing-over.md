---
slug: meiosis-crossing-over
title: Why you are not a copy of your parents
chapter: heredity
summary: Meet the moment two matching chromosomes swap pieces, so every egg and sperm is new.
issue: 16
lectures: [12, 13, 14]
keywords: ["meiosis", "crossing over", "recombination", "homolog", "synaptonemal complex", "Holliday junction", "DMC1", "linkage", "genetic map"]
structures: ["7C9C", "6F5X", "1DCW"]
scales: [{"name": "Seminiferous tubule", "size": "200 µm", "sizeMeters": 0.0002}, {"name": "Cell in early meiosis", "size": "12 µm", "sizeMeters": 1.2e-05}, {"name": "Paired chromosomes", "size": "1 µm", "sizeMeters": 1e-06}, {"name": "The zipper and the search", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Crossed strands", "size": "4 nm", "sizeMeters": 4e-09}]
---

# Why you are not a copy of your parents

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Meet the moment two matching chromosomes swap pieces, so every egg and sperm is new.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Seminiferous tubule | 200 µm | A ring of developing sperm cells, youngest at the edge. |
| Cell in early meiosis | 12 µm | A nucleus with chromosome pairs as thick threads. |
| Paired chromosomes | 1 µm | Two homologs held side by side by a zipper, each made of two sisters. |
| The zipper and the search | 100 nm | The protein zipper (SYCP1 in 6F5X) and a DMC1 filament (7C9C) looking for its match. |
| Crossed strands | 4 nm | A four-way DNA junction like 1DCW. |

**The moment.** Near the end something happens: two strands trade partners, the junction is resolved, and a piece of color has moved to the other chromosome. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [7C9C](https://www.rcsb.org/structure/7C9C) | Human DMC1 pre-synaptic complexes | Homo sapiens, synthetic construct | 3.33 Å | [doi:10.1038/s41467-020-20258-1](https://doi.org/10.1038/s41467-020-20258-1) |
| [6F5X](https://www.rcsb.org/structure/6F5X) | Crystal structure of the SYCP1 N-terminal head-to-head assembly in closed conformation | Homo sapiens | 1.91 Å | [doi:10.1038/s41594-018-0078-9](https://doi.org/10.1038/s41594-018-0078-9) |
| [1DCW](https://www.rcsb.org/structure/1DCW) | Structure of a four-way junction in an inverted repeat sequence | synthetic | 2.1 Å | [doi:10.1073/pnas.97.8.3971](https://doi.org/10.1073/pnas.97.8.3971) |

UniProt entries for the proteins in them:

- 7C9C: [Q14565](https://www.uniprot.org/uniprotkb/Q14565/entry)
- 6F5X: [Q15431](https://www.uniprot.org/uniprotkb/Q15431/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 12, cell division](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-12-genetics-12014cell-division-and-segregating-genetic-material/):

- [ ] Diploid cells hold two homologs; gametes hold one.
- [ ] Meiosis separates homologs first, then sisters.

From [lecture 13, Mendel and inheritance](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-13-genetics-22014rules-of-inheritance/):

- [ ] Independent assortment: probabilities of separate traits multiply.

From [lecture 14, linkage and gene maps](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-14-genetics-32014linkage-crossing-over/):

- [ ] Genes close together on a chromosome are inherited together.
- [ ] Homologs swap segments by crossing over.
- [ ] Recombination frequency measures map distance in centimorgans.
- [ ] All four products of one meiosis can be read in yeast spores.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Crossing over is between homologs, not between sisters.
- Homologs part in the first division, sisters in the second.
- At least one crossover per pair is needed to part them safely.
- Genes far apart on a chromosome are shuffled more often than close ones.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/11-1-the-process-of-meiosis
- https://openstax.org/books/biology-2e/pages/13-1-chromosomal-theory-and-genetic-linkage

## How to build it

1. Run `npm run new-scene -- meiosis-crossing-over`. It copies the template to `src/scenes/meiosis-crossing-over/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- meiosis-crossing-over` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- meiosis-crossing-over 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- meiosis-crossing-over`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `meiosis-crossing-over` and chapter `heredity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
