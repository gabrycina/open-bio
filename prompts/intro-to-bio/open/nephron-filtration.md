---
slug: nephron-filtration
title: How a kidney cleans your blood
chapter: organs
summary: Enter one of a million tiny filters and follow the water your body decides to keep.
issue: 26
lectures: []
keywords: ["kidney", "nephron", "glomerulus", "podocyte", "filtration", "aquaporin", "reabsorption", "urine"]
structures: ["1J4N", "4NEF"]
scales: [{"name": "Kidney", "size": "11 cm", "sizeMeters": 0.11}, {"name": "Glomerulus", "size": "200 µm", "sizeMeters": 0.0002}, {"name": "Podocytes", "size": "10 µm", "sizeMeters": 1e-05}, {"name": "The filter", "size": "300 nm", "sizeMeters": 3e-07}, {"name": "Water channel", "size": "5 nm", "sizeMeters": 5e-09}, {"name": "Water in single file", "size": "1 nm", "sizeMeters": 1e-09}]
---

# How a kidney cleans your blood

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Enter one of a million tiny filters and follow the water your body decides to keep.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Kidney | 11 cm | A cut kidney with its outer cortex and inner pyramids. |
| Glomerulus | 200 µm | A knot of capillaries inside its cup. |
| Podocytes | 10 µm | Cells wrapping a capillary with interlocking feet. |
| The filter | 300 nm | Pores, a thin sheet and the slits between the feet. |
| Water channel | 5 nm | An aquaporin from 4NEF in the wall of a collecting duct. |
| Water in single file | 1 nm | Water molecules passing one behind the other. |

**The moment.** Near the end something happens: water, salt and sugar pass the filter, cells and large proteins stay, and most water is then taken back. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1J4N](https://www.rcsb.org/structure/1J4N) | Crystal Structure of the AQP1 water channel | Bos taurus | 2.2 Å | [doi:10.1038/414872a](https://doi.org/10.1038/414872a) |
| [4NEF](https://www.rcsb.org/structure/4NEF) | X-ray structure of human Aquaporin 2 | Homo sapiens | 2.75 Å | [doi:10.1073/pnas.1321406111](https://doi.org/10.1073/pnas.1321406111) |

UniProt entries for the proteins in them:

- 1J4N: [P47865](https://www.uniprot.org/uniprotkb/P47865/entry)
- 4NEF: [P41181](https://www.uniprot.org/uniprotkb/P41181/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

This lesson goes beyond the 7.016 lectures. It must show the full story in the table above, ending with the moment.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Aquaporins are in the tubules, not in the glomerular filter. Travel there on screen; do not cut.
- About 180 liters are filtered each day and nearly all is taken back.
- 4NEF is human aquaporin-2; 1J4N is bovine aquaporin-1.
- Aquaporins pass water, not ions.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/41-2-the-kidneys-and-osmoregulatory-organs
- https://openstax.org/books/biology-2e/pages/41-3-excretion-systems

## How to build it

1. Run `npm run new-scene -- nephron-filtration`. It copies the template to `src/scenes/nephron-filtration/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- nephron-filtration` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- nephron-filtration 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- nephron-filtration`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `nephron-filtration` and chapter `organs`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
