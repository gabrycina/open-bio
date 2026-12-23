---
slug: liver-enzymes-metabolism
title: How the liver handles food and drugs
chapter: energy
summary: Travel through a liver lobule to an enzyme that turns one molecule into another thousands of times.
issue: 6
lectures: [4, 5, 13]
keywords: ["enzyme", "active site", "activation energy", "phenylalanine hydroxylase", "PKU", "cytochrome P450", "CYP3A4", "glycogen", "hepatocyte"]
structures: ["6HYC", "1TQN", "3NXU"]
scales: [{"name": "Liver lobule", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Row of liver cells", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Smooth ER", "size": "500 nm", "sizeMeters": 5e-07}, {"name": "Drug-processing enzyme", "size": "7 nm", "sizeMeters": 7e-09}, {"name": "Active site", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# How the liver handles food and drugs

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Travel through a liver lobule to an enzyme that turns one molecule into another thousands of times.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Liver lobule | 1 mm | A six-sided lobule with blood flowing from the corners to the central vein. |
| Row of liver cells | 50 µm | Hepatocytes beside a leaky blood channel, with glycogen granules inside. |
| Smooth ER | 500 nm | Curving membrane tubes studded with enzymes. |
| Drug-processing enzyme | 7 nm | CYP3A4 from 3NXU anchored in the membrane with the drug ritonavir in its pocket. |
| Active site | 1.5 nm | The heme iron, the bound molecule and the few side chains around them. |

**The moment.** Near the end something happens: a molecule enters, is held close to the iron, and leaves changed, while the enzyme is ready for the next one. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6HYC](https://www.rcsb.org/structure/6HYC) | The structure of full-length human phenylalanine hydroxylase in complex with the cofactor and negative regulator tetrahydrobiopterin | Homo sapiens | 3.18 Å | [doi:10.1073/pnas.1902639116](https://doi.org/10.1073/pnas.1902639116) |
| [1TQN](https://www.rcsb.org/structure/1TQN) | Crystal Structure of Human Microsomal P450 3A4 | Homo sapiens | 2.05 Å | [doi:10.1074/jbc.C400293200](https://doi.org/10.1074/jbc.C400293200) |
| [3NXU](https://www.rcsb.org/structure/3NXU) | Crystal structure of human cytochrome P4503A4 bound to an inhibitor ritonavir | Homo sapiens | 2 Å | [doi:10.1073/pnas.1010693107](https://doi.org/10.1073/pnas.1010693107) |

UniProt entries for the proteins in them:

- 6HYC: [P00439](https://www.uniprot.org/uniprotkb/P00439/entry)
- 1TQN: [P08684](https://www.uniprot.org/uniprotkb/P08684/entry)
- 3NXU: [P08684](https://www.uniprot.org/uniprotkb/P08684/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 4, enzymes and hemoglobin](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-4-enzymes-and-metabolism/):

- [ ] Free energy decides whether a reaction can run; enthalpy and entropy both count.
- [ ] Enzymes lower the activation barrier but leave the equilibrium alone.
- [ ] A substrate fits an active site and is held by weak forces.

From [lecture 5, carbohydrates and metabolism](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-5-carbohydrates-and-glycoproteins/):

- [ ] Sugars switch between open-chain and ring forms.
- [ ] The linkage decides the polymer: glycogen stores energy, cellulose builds walls.
- [ ] Phenylalanine hydroxylase turns phenylalanine into tyrosine; losing it causes PKU.
- [ ] Pulling product away drives an unfavorable reaction forward.

From [lecture 13, Mendel and inheritance](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-13-genetics-22014rules-of-inheritance/):

- [ ] Many recessive alleles code for a broken enzyme.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- An enzyme speeds a reaction but does not move its equilibrium.
- PKU comes from losing phenylalanine hydroxylase (6HYC), not from CYP3A4. Keep the two stories clearly apart.
- Ritonavir in 3NXU is an inhibitor. Do not show it being processed as if it were an ordinary substrate.
- Blood flows from portal corners toward the central vein.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/34-3-digestive-system-processes
- https://openstax.org/books/biology-2e/pages/6-5-enzymes

## How to build it

1. Run `npm run new-scene -- liver-enzymes-metabolism`. It copies the template to `src/scenes/liver-enzymes-metabolism/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- liver-enzymes-metabolism` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- liver-enzymes-metabolism 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- liver-enzymes-metabolism`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `liver-enzymes-metabolism` and chapter `energy`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
