---
slug: mendel-pea-genetics
title: What made Mendel's peas wrinkled
chapter: heredity
summary: Start with a round and a wrinkled pea and end at the enzyme that explains the famous 3 to 1.
issue: 17
lectures: [13]
keywords: ["Mendel", "dominant", "recessive", "allele", "genotype", "phenotype", "starch branching enzyme", "independent assortment"]
structures: ["3AMK"]
scales: [{"name": "Open pea pod", "size": "6 cm", "sizeMeters": 0.06}, {"name": "One pea", "size": "8 mm", "sizeMeters": 0.008}, {"name": "Storage cells", "size": "100 µm", "sizeMeters": 0.0001}, {"name": "Starch grain", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Branching enzyme", "size": "10 nm", "sizeMeters": 1e-08}]
---

# What made Mendel's peas wrinkled

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Start with a round and a wrinkled pea and end at the enzyme that explains the famous 3 to 1.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Open pea pod | 6 cm | A pod with round and wrinkled peas together. |
| One pea | 8 mm | A round and a wrinkled pea, cut open. |
| Storage cells | 100 µm | Cells full of starch grains, large and smooth on one side, split and few on the other. |
| Starch grain | 20 µm | Layered growth rings in one grain. |
| Branching enzyme | 10 nm | A starch branching enzyme of the same family (3AMK, from rice) on a sugar chain. |

**The moment.** Near the end something happens: a cross plays out in peas: one working copy of the gene is enough, so three in four look round. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [3AMK](https://www.rcsb.org/structure/3AMK) | Structure of the Starch Branching Enzyme I (BEI) from Oryza sativa L | Oryza sativa Japonica Group | 1.9 Å | [doi:10.1093/glycob/cwr049](https://doi.org/10.1093/glycob/cwr049) |

UniProt entries for the proteins in them:

- 3AMK: [Q01401](https://www.uniprot.org/uniprotkb/Q01401/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 13, Mendel and inheritance](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-13-genetics-22014rules-of-inheritance/):

- [ ] Mendel found that traits come from paired factors that separate.
- [ ] Dominant alleles hide recessive ones in the 3 to 1 ratio.
- [ ] Independent assortment: probabilities of separate traits multiply.
- [ ] Sex-linked traits such as white eyes follow the X chromosome.
- [ ] Many recessive alleles code for a broken enzyme.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The wrinkled trait comes from losing one starch branching enzyme (SBEI), so less branched starch forms and the seed takes up more water, then shrinks as it dries.
- 3AMK is the rice enzyme. No pea structure is used; say so.
- Dominant does not mean common or better.
- Ratios are averages over many seeds, not a promise for four.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/12-1-mendels-experiments-and-the-laws-of-probability
- https://openstax.org/books/biology-2e/pages/12-2-characteristics-and-traits

## How to build it

1. Run `npm run new-scene -- mendel-pea-genetics`. It copies the template to `src/scenes/mendel-pea-genetics/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- mendel-pea-genetics` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- mendel-pea-genetics 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- mendel-pea-genetics`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `mendel-pea-genetics` and chapter `heredity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
