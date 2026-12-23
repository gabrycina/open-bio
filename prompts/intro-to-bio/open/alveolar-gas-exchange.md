---
slug: alveolar-gas-exchange
title: Where air becomes breath
chapter: organs
summary: Breathe in, and follow oxygen across the thinnest wall in the body into a red cell.
issue: 25
lectures: [4]
keywords: ["alveolus", "oxygen", "carbon dioxide", "diffusion", "capillary", "surfactant", "hemoglobin", "carbonic anhydrase"]
structures: ["2DN1", "1CA2", "4YZF"]
scales: [{"name": "Lung", "size": "25 cm", "sizeMeters": 0.25}, {"name": "Air sacs", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "One alveolus", "size": "200 µm", "sizeMeters": 0.0002}, {"name": "The thin wall", "size": "2 µm", "sizeMeters": 2e-06}, {"name": "Inside a red cell", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Oxygen on heme", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# Where air becomes breath

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Breathe in, and follow oxygen across the thinnest wall in the body into a red cell.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Lung | 25 cm | The airways branching like a tree. |
| Air sacs | 500 µm | A cluster of alveoli at the end of a tiny airway. |
| One alveolus | 200 µm | A bubble wrapped in a net of capillaries. |
| The thin wall | 2 µm | Air on one side, a red cell on the other, with a very thin barrier between. |
| Inside a red cell | 100 nm | Hemoglobin packed almost shoulder to shoulder, with carbonic anhydrase between. |
| Oxygen on heme | 1.5 nm | One oxygen bound to iron in 2DN1. |

**The moment.** Near the end something happens: the chest expands, oxygen drifts across, and blood turns from dark to bright red. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [2DN1](https://www.rcsb.org/structure/2DN1) | 1.25A resolution crystal structure of human hemoglobin in the oxy form | Homo sapiens | 1.25 Å | [doi:10.1016/j.jmb.2006.05.036](https://doi.org/10.1016/j.jmb.2006.05.036) |
| [1CA2](https://www.rcsb.org/structure/1CA2) | Refined structure of human carbonic anhydrase ii at 2.0 angstroms resolution | Homo sapiens | 2 Å | [doi:10.1002/prot.340040406](https://doi.org/10.1002/prot.340040406) |
| [4YZF](https://www.rcsb.org/structure/4YZF) | Crystal structure of the anion exchanger domain of human erythrocyte Band 3 | Mus musculus, Homo sapiens | 3.5 Å | [doi:10.1126/science.aaa4335](https://doi.org/10.1126/science.aaa4335) |

UniProt entries for the proteins in them:

- 2DN1: [P68871](https://www.uniprot.org/uniprotkb/P68871/entry), [P69905](https://www.uniprot.org/uniprotkb/P69905/entry)
- 1CA2: [P00918](https://www.uniprot.org/uniprotkb/P00918/entry)
- 4YZF: [P02730](https://www.uniprot.org/uniprotkb/P02730/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 4, enzymes and hemoglobin](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-4-enzymes-and-metabolism/):

- [ ] Hemoglobin is a tetramer that carries oxygen in red cells.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Gases move by diffusion alone. Nothing pumps them.
- The barrier is well under one micrometer in most places.
- Most carbon dioxide travels as bicarbonate, made by carbonic anhydrase.
- Blood without oxygen is dark red, not blue. If you use blue, say it is a color code.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/39-2-gas-exchange-across-respiratory-surfaces
- https://openstax.org/books/biology-2e/pages/39-4-transport-of-gases-in-human-bodily-fluids

## How to build it

1. Run `npm run new-scene -- alveolar-gas-exchange`. It copies the template to `src/scenes/alveolar-gas-exchange/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- alveolar-gas-exchange` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- alveolar-gas-exchange 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- alveolar-gas-exchange`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `alveolar-gas-exchange` and chapter `organs`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
