---
slug: photosynthesis-chloroplast
title: How a leaf catches light
chapter: energy
summary: Go from a green leaf to the metal cluster that splits water and gives us oxygen.
issue: 8
lectures: [5]
keywords: ["photosystem II", "chlorophyll", "thylakoid", "chloroplast", "light reactions", "oxygen", "starch"]
structures: ["3WU2", "5XNL", "3AMK"]
scales: [{"name": "Leaf cross-section", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "Leaf cell", "size": "40 µm", "sizeMeters": 4e-05}, {"name": "Chloroplast", "size": "5 µm", "sizeMeters": 5e-06}, {"name": "Thylakoid membrane", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "Water-splitting cluster", "size": "1 nm", "sizeMeters": 1e-09}]
---

# How a leaf catches light

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Go from a green leaf to the metal cluster that splits water and gives us oxygen.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Leaf cross-section | 500 µm | Upper skin, tall green cells, airy spongy layer and a pore below. |
| Leaf cell | 40 µm | Chloroplasts pressed against the wall around a large clear vacuole. |
| Chloroplast | 5 µm | Stacks of thylakoids joined by sheets, with a pale starch grain. |
| Thylakoid membrane | 50 nm | Photosystem II and its antenna proteins (5XNL) side by side in the membrane. |
| Water-splitting cluster | 1 nm | The four manganese, one calcium cluster from 3WU2 with water molecules around it. |

**The moment.** Near the end something happens: light lands on the antenna, the energy hops inward, and after four flashes one oxygen molecule leaves. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [3WU2](https://www.rcsb.org/structure/3WU2) | Crystal structure analysis of Photosystem II complex | Thermostichus vulcanus | 1.9 Å | [doi:10.1038/nature09913](https://doi.org/10.1038/nature09913) |
| [5XNL](https://www.rcsb.org/structure/5XNL) | Structure of stacked C2S2M2-type PSII-LHCII supercomplex from Pisum sativum | Pisum sativum | 2.7 Å | [doi:10.1126/science.aan0327](https://doi.org/10.1126/science.aan0327) |
| [3AMK](https://www.rcsb.org/structure/3AMK) | Structure of the Starch Branching Enzyme I (BEI) from Oryza sativa L | Oryza sativa Japonica Group | 1.9 Å | [doi:10.1093/glycob/cwr049](https://doi.org/10.1093/glycob/cwr049) |

UniProt entries for the proteins in them:

- 3WU2: [D0VWR1](https://www.uniprot.org/uniprotkb/D0VWR1/entry), [D0VWR2](https://www.uniprot.org/uniprotkb/D0VWR2/entry), [D0VWR3](https://www.uniprot.org/uniprotkb/D0VWR3/entry), [D0VWR4](https://www.uniprot.org/uniprotkb/D0VWR4/entry), [D0VWR5](https://www.uniprot.org/uniprotkb/D0VWR5/entry), [D0VWR7](https://www.uniprot.org/uniprotkb/D0VWR7/entry), [D0VWR8](https://www.uniprot.org/uniprotkb/D0VWR8/entry), [P0A387](https://www.uniprot.org/uniprotkb/P0A387/entry) and 11 more on the entry page
- 5XNL: [A0A2D0TCJ0](https://www.uniprot.org/uniprotkb/A0A2D0TCJ0/entry), [A0A2D0TCJ1](https://www.uniprot.org/uniprotkb/A0A2D0TCJ1/entry), [A0A2D0TCJ2](https://www.uniprot.org/uniprotkb/A0A2D0TCJ2/entry), [A0A2D0TCJ3](https://www.uniprot.org/uniprotkb/A0A2D0TCJ3/entry), [D5MAJ8](https://www.uniprot.org/uniprotkb/D5MAJ8/entry), [D5MAJ9](https://www.uniprot.org/uniprotkb/D5MAJ9/entry), [P06004](https://www.uniprot.org/uniprotkb/P06004/entry), [P06006](https://www.uniprot.org/uniprotkb/P06006/entry) and 16 more on the entry page
- 3AMK: [Q01401](https://www.uniprot.org/uniprotkb/Q01401/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 5, carbohydrates and metabolism](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-5-carbohydrates-and-glycoproteins/):

- [ ] The linkage decides the polymer: glycogen stores energy, cellulose builds walls.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Oxygen comes from water, not from carbon dioxide.
- It takes four light-driven steps to make one oxygen molecule.
- Energy moves between chlorophylls; the chlorophylls themselves stay in place.
- Starch is made in the stroma, not in the thylakoid.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis

## How to build it

1. Run `npm run new-scene -- photosynthesis-chloroplast`. It copies the template to `src/scenes/photosynthesis-chloroplast/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- photosynthesis-chloroplast` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- photosynthesis-chloroplast 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- photosynthesis-chloroplast`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `photosynthesis-chloroplast` and chapter `energy`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
