---
slug: cell-cycle-cyclin-cdk
title: The clock that tells a cell to divide
chapter: heredity
summary: Follow the rise and fall of one protein that decides when a cell copies its DNA.
issue: 14
lectures: [16, 21, 23, 25]
keywords: ["cell cycle", "cyclin", "CDK2", "checkpoint", "retinoblastoma", "E2F", "p53", "phosphorylation", "yeast"]
structures: ["1FIN", "1QMZ", "1N4M"]
scales: [{"name": "Growing cells", "size": "100 µm", "sizeMeters": 0.0001}, {"name": "One cell", "size": "15 µm", "sizeMeters": 1.5e-05}, {"name": "Nucleus", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "Cyclin meets kinase", "size": "8 nm", "sizeMeters": 8e-09}, {"name": "Active site", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# The clock that tells a cell to divide

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow the rise and fall of one protein that decides when a cell copies its DNA.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Growing cells | 100 µm | A field of cells at different stages of the cycle. |
| One cell | 15 µm | A single cell growing before it copies its DNA. |
| Nucleus | 6 µm | Genes held shut by the Rb protein. |
| Cyclin meets kinase | 8 nm | Cyclin A docking onto CDK2, from 1FIN. |
| Active site | 1.5 nm | The site from 1QMZ with ATP and the target peptide lined up. |

**The moment.** Near the end something happens: cyclin arrives, the kinase snaps into its working shape, Rb is tagged and the genes switch on. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1FIN](https://www.rcsb.org/structure/1FIN) | Cyclin a-cyclin-dependent kinase 2 complex | Homo sapiens | 2.3 Å | [doi:10.1038/376313a0](https://doi.org/10.1038/376313a0) |
| [1QMZ](https://www.rcsb.org/structure/1QMZ) | Phosphorylated cdk2-cyclyin a-substrate peptide complex | Homo sapiens | 2.2 Å | [doi:10.1038/15674](https://doi.org/10.1038/15674) |
| [1N4M](https://www.rcsb.org/structure/1N4M) | Structure of Rb tumor suppressor bound to the transactivation domain of E2F-2 | Homo sapiens | 2.2 Å | [doi:10.1101/gad.1046102](https://doi.org/10.1101/gad.1046102) |

UniProt entries for the proteins in them:

- 1FIN: [P20248](https://www.uniprot.org/uniprotkb/P20248/entry), [P24941](https://www.uniprot.org/uniprotkb/P24941/entry)
- 1QMZ: [P20248](https://www.uniprot.org/uniprotkb/P20248/entry), [P24941](https://www.uniprot.org/uniprotkb/P24941/entry)
- 1N4M: [P06400](https://www.uniprot.org/uniprotkb/P06400/entry), [Q14209](https://www.uniprot.org/uniprotkb/Q14209/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 16, cloning and gene editing](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-16-recombinant-dna-and-cloning/):

- [ ] A library of clones finds a gene by rescuing a mutant.

From [lecture 21, signaling pathways](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-21-cell-signaling-22014examples/):

- [ ] Kinases add phosphate, phosphatases remove it.

From [lecture 23, the cell cycle](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-23-cell-cycle-and-checkpoints/):

- [ ] The cycle runs G1, S, G2, M in order.
- [ ] Temperature-sensitive yeast mutants uncovered the cycle genes.
- [ ] A kinase is active only while bound to its cyclin.
- [ ] Destroying cyclin through ubiquitin drives the cycle forward.
- [ ] Checkpoints pause the cycle when DNA is damaged.

From [lecture 25, cancer genes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-25-cancer-1/):

- [ ] Tumor suppressors must usually lose both copies.
- [ ] Retinoblastoma protein holds back E2F until cyclin-CDK acts.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The amount of kinase stays steady; cyclin rises and falls.
- Full activity also needs a phosphate on the kinase itself (1QMZ has it, 1FIN does not).
- 1N4M shows Rb with E2F-2, which cyclin-CDK activity breaks up.
- DNA damage stops the cycle; it does not run backward.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle
- https://openstax.org/books/biology-2e/pages/10-3-control-of-the-cell-cycle

## How to build it

1. Run `npm run new-scene -- cell-cycle-cyclin-cdk`. It copies the template to `src/scenes/cell-cycle-cyclin-cdk/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- cell-cycle-cyclin-cdk` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- cell-cycle-cyclin-cdk 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- cell-cycle-cyclin-cdk`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `cell-cycle-cyclin-cdk` and chapter `heredity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
