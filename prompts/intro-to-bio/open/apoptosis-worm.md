---
slug: apoptosis-worm
title: The death that shapes a body
chapter: cancer
summary: In a tiny worm, 131 cells always die on time. See the machine that carries it out.
issue: 31
lectures: [15, 24]
keywords: ["apoptosis", "C. elegans", "CED-3", "CED-4", "CED-9", "EGL-1", "caspase", "apoptosome", "programmed cell death"]
structures: ["3LQQ", "1TY4", "3J2T", "1PAU"]
scales: [{"name": "Worm", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Embryo", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Dying cell", "size": "5 µm", "sizeMeters": 5e-06}, {"name": "The apoptosome", "size": "15 nm", "sizeMeters": 1.5e-08}, {"name": "The safety catch", "size": "6 nm", "sizeMeters": 6e-09}]
---

# The death that shapes a body

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. In a tiny worm, 131 cells always die on time. See the machine that carries it out.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Worm | 1 mm | A see-through adult worm, one millimeter long. |
| Embryo | 50 µm | An embryo with one cell rounding up while its neighbors close in. |
| Dying cell | 5 µm | A shrinking cell with a condensed nucleus, being swallowed by its neighbor. |
| The apoptosome | 15 nm | The eight-part ring of CED-4 from 3LQQ. |
| The safety catch | 6 nm | EGL-1 gripping CED-9 from 1TY4, which sets CED-4 free. |

**The moment.** Near the end something happens: the catch is released, the ring assembles, the cutter wakes and the cell folds itself away. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [3LQQ](https://www.rcsb.org/structure/3LQQ) | Structure of the CED-4 Apoptosome | Caenorhabditis elegans | 3.534 Å | [doi:10.1016/j.cell.2010.03.017](https://doi.org/10.1016/j.cell.2010.03.017) |
| [1TY4](https://www.rcsb.org/structure/1TY4) | Crystal structure of a CED-9/EGL-1 complex | Caenorhabditis elegans | 2.2 Å | [doi:10.1016/j.molcel.2004.08.022](https://doi.org/10.1016/j.molcel.2004.08.022) |
| [3J2T](https://www.rcsb.org/structure/3J2T) | An improved model of the human apoptosome | Bos taurus, Homo sapiens | 9.5 Å | [doi:10.1021/bi301721g](https://doi.org/10.1021/bi301721g) |
| [1PAU](https://www.rcsb.org/structure/1PAU) | Crystal structure of the complex of apopain with the tetrapeptide aldehyde inhibitor AC-DEVD-CHO | Homo sapiens | 2.5 Å | [doi:10.1038/nsb0796-619](https://doi.org/10.1038/nsb0796-619) |

UniProt entries for the proteins in them:

- 3LQQ: [P30429](https://www.uniprot.org/uniprotkb/P30429/entry)
- 1TY4: [O61667](https://www.uniprot.org/uniprotkb/O61667/entry), [P41958](https://www.uniprot.org/uniprotkb/P41958/entry)
- 3J2T: [O14727](https://www.uniprot.org/uniprotkb/O14727/entry), [P62894](https://www.uniprot.org/uniprotkb/P62894/entry)
- 1PAU: [P42574](https://www.uniprot.org/uniprotkb/P42574/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 15, genetic screens and development](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-15-genetics-42014the-power-of-model-organisms-in-biological-discovery/):

- [ ] A forward genetic screen makes random mutants, then finds the gene.
- [ ] Worm mutants revealed the genes for programmed cell death.
- [ ] Neighboring cells engulf the dead cell.

From [lecture 24, stem cells](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-24-stem-cells-apoptosis-and-tissue-homeostasis/):

- [ ] Cell death balances cell birth.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The worm ring has 8 parts. The human one (3J2T) has 7. Do not mix them.
- 1PAU is human caspase-3, a relative of the worm CED-3. Label it.
- Apoptosis is tidy. The cell does not burst.
- 131 of 1,090 body cells die during the development of the hermaphrodite.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/9-3-response-to-the-signal

## How to build it

1. Run `npm run new-scene -- apoptosis-worm`. It copies the template to `src/scenes/apoptosis-worm/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- apoptosis-worm` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- apoptosis-worm 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- apoptosis-worm`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `apoptosis-worm` and chapter `cancer`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
