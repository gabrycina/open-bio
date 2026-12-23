---
slug: intestinal-crypt-wnt
title: The gut that rebuilds itself every week
chapter: organs
summary: Slide down between the folds of the gut to the stem cells and the signal that keeps them young.
issue: 28
lectures: [24, 25]
keywords: ["stem cell", "crypt", "villus", "Paneth cell", "Wnt", "beta-catenin", "APC", "colon cancer", "LGR5"]
structures: ["4F0A", "1TH1", "1JDH", "1JPW"]
scales: [{"name": "Gut lining", "size": "1 cm", "sizeMeters": 0.01}, {"name": "Villus and crypts", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "Bottom of a crypt", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Cell surface", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "Wnt and Frizzled", "size": "7 nm", "sizeMeters": 7e-09}, {"name": "Beta-catenin at work", "size": "4 nm", "sizeMeters": 4e-09}]
---

# The gut that rebuilds itself every week

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Slide down between the folds of the gut to the stem cells and the signal that keeps them young.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Gut lining | 1 cm | Folds covered in a carpet of villi. |
| Villus and crypts | 500 µm | One finger-like villus with small pits at its base. |
| Bottom of a crypt | 50 µm | Slim stem cells squeezed between granular Paneth cells. |
| Cell surface | 50 nm | Wnt reaching its receptor. |
| Wnt and Frizzled | 7 nm | Wnt8 gripping the receptor domain, from 4F0A. |
| Beta-catenin at work | 4 nm | The curved protein with its partner TCF-4, from 1JPW. |

**The moment.** Near the end something happens: Wnt arrives, the machine that destroys beta-catenin stops, and the stem cell divides. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [4F0A](https://www.rcsb.org/structure/4F0A) | Crystal structure of XWnt8 in complex with the cysteine-rich domain of Frizzled 8 | Xenopus laevis, Mus musculus | 3.25 Å | [doi:10.1126/science.1222879](https://doi.org/10.1126/science.1222879) |
| [1TH1](https://www.rcsb.org/structure/1TH1) | Beta-catenin in complex with a phosphorylated APC 20aa repeat fragment | Homo sapiens | 2.5 Å | [doi:10.1016/j.molcel.2004.08.001](https://doi.org/10.1016/j.molcel.2004.08.001) |
| [1JDH](https://www.rcsb.org/structure/1JDH) | Crystal structure of beta-catenin and htcf-4 | Homo sapiens | 1.9 Å | [doi:10.1038/nsb718](https://doi.org/10.1038/nsb718) |
| [1JPW](https://www.rcsb.org/structure/1JPW) | Crystal Structure of a Human Tcf-4 / beta-Catenin Complex | Homo sapiens | 2.5 Å | [doi:10.1038/nsb720](https://doi.org/10.1038/nsb720) |

UniProt entries for the proteins in them:

- 4F0A: [P28026](https://www.uniprot.org/uniprotkb/P28026/entry), [Q61091](https://www.uniprot.org/uniprotkb/Q61091/entry)
- 1TH1: [P25054](https://www.uniprot.org/uniprotkb/P25054/entry), [P35222](https://www.uniprot.org/uniprotkb/P35222/entry)
- 1JDH: [P35222](https://www.uniprot.org/uniprotkb/P35222/entry), [Q9NQB0](https://www.uniprot.org/uniprotkb/Q9NQB0/entry)
- 1JPW: [P35222](https://www.uniprot.org/uniprotkb/P35222/entry), [Q9NQB0](https://www.uniprot.org/uniprotkb/Q9NQB0/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 24, stem cells](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-24-stem-cells-apoptosis-and-tissue-homeostasis/):

- [ ] Stem cells renew themselves and give rise to specialized cells.
- [ ] The gut lining is replaced every few days from the crypts.
- [ ] Paneth cells form the niche that supplies Wnt.
- [ ] Wnt stops the destruction complex, so beta-catenin builds up.
- [ ] Cell death balances cell birth.

From [lecture 25, cancer genes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-25-cancer-1/):

- [ ] Tumor suppressors must usually lose both copies.
- [ ] Losing APC starts most colon polyps.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Cells are born in the crypt and are shed at the top of the villus a few days later.
- 4F0A pairs frog Wnt8 with mouse Frizzled 8. Say so.
- With no Wnt, beta-catenin is destroyed. With APC lost, it is never destroyed.
- The small intestine has villi; the colon has crypts only.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/34-1-digestive-systems
- https://openstax.org/books/biology-2e/pages/10-4-cancer-and-the-cell-cycle

## How to build it

1. Run `npm run new-scene -- intestinal-crypt-wnt`. It copies the template to `src/scenes/intestinal-crypt-wnt/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- intestinal-crypt-wnt` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- intestinal-crypt-wnt 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- intestinal-crypt-wnt`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `intestinal-crypt-wnt` and chapter `organs`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
