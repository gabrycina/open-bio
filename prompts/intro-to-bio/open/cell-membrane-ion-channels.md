---
slug: cell-membrane-ion-channels
title: The wall every cell lives behind
chapter: molecules
summary: Zoom into a red blood cell to see the thin oily film around it, and the channel that lets only potassium through.
issue: 1
lectures: [1, 2]
keywords: ["phospholipid", "lipid bilayer", "potassium channel", "KcsA", "hydrophobic", "cholesterol", "selectivity filter"]
structures: ["1K4C"]
scales: [{"name": "Drop of blood", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Red blood cell", "size": "8 µm", "sizeMeters": 8e-06}, {"name": "Membrane patch", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Lipid bilayer", "size": "6 nm", "sizeMeters": 6e-09}, {"name": "Potassium channel", "size": "4 nm", "sizeMeters": 4e-09}, {"name": "Selectivity filter", "size": "1.2 nm", "sizeMeters": 1.2e-09}]
---

# The wall every cell lives behind

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Zoom into a red blood cell to see the thin oily film around it, and the channel that lets only potassium through.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Drop of blood | 1 mm | Crowded red blood cells sliding past each other in plasma. |
| Red blood cell | 8 µm | One biconcave disc, 8 µm across, with a soft dimple and no nucleus. |
| Membrane patch | 100 nm | A gently rippling sheet with proteins floating in it. |
| Lipid bilayer | 6 nm | Two leaflets seen edge-on: water-loving heads outside, oily tails inside, cholesterol tucked between tails, straight and kinked tails side by side. |
| Potassium channel | 4 nm | KcsA from 1K4C as four subunits around one pore, cut open to show the path. |
| Selectivity filter | 1.2 nm | Potassium ions in single file, each held by backbone oxygens, with a sodium ion left outside. |

**The moment.** Near the end something happens: a line of potassium ions steps through the filter while a sodium ion is turned away. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1K4C](https://www.rcsb.org/structure/1K4C) | Potassium Channel KcsA-Fab complex in high concentration of K+ | Mus musculus, Streptomyces lividans | 2 Å | [doi:10.1038/35102009](https://doi.org/10.1038/35102009) |

UniProt entries for the proteins in them:

- 1K4C: [P01837](https://www.uniprot.org/uniprotkb/P01837/entry), [P0A334](https://www.uniprot.org/uniprotkb/P0A334/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 1, welcome and course overview](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-1-welcome-introduction-and-course-organization/):

- [ ] Non-covalent forces hold biological structures together.

From [lecture 2, chemical bonds, lipids and membranes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-2-chemical-bonding-and-molecular-interactions-lipids-and-membranes/):

- [ ] A few elements (C, H, N, O, P, S) make up most of a cell.
- [ ] Covalent bonds are strong; hydrogen bonds, charge and packing forces are weak but add up.
- [ ] Hydrophobic parts cluster away from water.
- [ ] Phospholipids assemble into bilayers on their own.
- [ ] Saturated, cis and trans fatty acids pack differently.
- [ ] Cholesterol and lipoproteins carry fats through blood.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- KcsA is a bacterial channel. Say so; do not present it as a red blood cell protein.
- Lipid tails are fluid. Do not draw them as rigid parallel sticks.
- Heads face water on both sides. Never draw a single layer.
- Ions pass without their full water shell inside the filter.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/5-1-components-and-structure
- https://openstax.org/books/biology-2e/pages/5-2-passive-transport

## How to build it

1. Run `npm run new-scene -- cell-membrane-ion-channels`. It copies the template to `src/scenes/cell-membrane-ion-channels/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- cell-membrane-ion-channels` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- cell-membrane-ion-channels 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- cell-membrane-ion-channels`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `cell-membrane-ion-channels` and chapter `molecules`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
