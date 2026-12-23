---
slug: insulin-signaling-glut4
title: How insulin opens the door for sugar
chapter: signals
summary: After a meal, one hormone tells muscle to take in glucose. Follow the message to the gate.
issue: 20
lectures: [20, 21]
keywords: ["insulin", "GLUT4", "glucose", "diabetes", "receptor tyrosine kinase", "AKT", "vesicle", "pancreas"]
structures: ["6PXV", "7WSM", "7WSN"]
scales: [{"name": "Muscle with capillaries", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "Muscle fiber edge", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Vesicle arriving", "size": "200 nm", "sizeMeters": 2e-07}, {"name": "Insulin receptor", "size": "24 nm", "sizeMeters": 2.4e-08}, {"name": "GLUT4 gate", "size": "5 nm", "sizeMeters": 5e-09}]
---

# How insulin opens the door for sugar

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. After a meal, one hormone tells muscle to take in glucose. Follow the message to the gate.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Muscle with capillaries | 500 µm | Muscle fibers with thin blood vessels between them. |
| Muscle fiber edge | 20 µm | The fiber surface with vesicles waiting below. |
| Vesicle arriving | 200 nm | A vesicle carrying GLUT4 fusing with the membrane. |
| Insulin receptor | 24 nm | The T-shaped receptor from 6PXV with insulin bound. |
| GLUT4 gate | 5 nm | The transporter (7WSM) with a path for glucose. |

**The moment.** Near the end something happens: insulin lands, vesicles fuse, and glucose begins to flow in one molecule at a time. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6PXV](https://www.rcsb.org/structure/6PXV) | Cryo-EM structure of full-length insulin receptor bound to 4 insulin. 3D refinement was focused on the extracellular region | Homo sapiens | 3.2 Å | [doi:10.7554/eLife.48630](https://doi.org/10.7554/eLife.48630) |
| [7WSM](https://www.rcsb.org/structure/7WSM) | Cryo-EM structure of human glucose transporter GLUT4 bound to cytochalasin B in lipid nanodiscs | Homo sapiens | 3.25 Å | [doi:10.1038/s41467-022-30235-5](https://doi.org/10.1038/s41467-022-30235-5) |
| [7WSN](https://www.rcsb.org/structure/7WSN) | Cryo-EM structure of human glucose transporter GLUT4 bound to cytochalasin B in detergent micelles | Homo sapiens | 3.31 Å | [doi:10.1038/s41467-022-30235-5](https://doi.org/10.1038/s41467-022-30235-5) |

UniProt entries for the proteins in them:

- 6PXV: [A6XGL2](https://www.uniprot.org/uniprotkb/A6XGL2/entry), [P06213](https://www.uniprot.org/uniprotkb/P06213/entry)
- 7WSM: [P14672](https://www.uniprot.org/uniprotkb/P14672/entry)
- 7WSN: [P14672](https://www.uniprot.org/uniprotkb/P14672/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 20, protein quality and signaling basics](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-20-cell-signaling-12014overview/):

- [ ] Signals can act on the same cell, a neighbor or a distant organ.
- [ ] Good signaling is specific, amplified and switched off by feedback.

From [lecture 21, signaling pathways](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-21-cell-signaling-22014examples/):

- [ ] Kinases add phosphate, phosphatases remove it.
- [ ] Receptor tyrosine kinases pair up and phosphorylate each other.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Insulin does not enter the cell to do this, and it does not carry glucose.
- GLUT4 lets glucose run downhill and uses no ATP.
- GLUT4 waits in vesicles inside the cell until the signal comes.
- 7WSM and 7WSN hold an inhibitor. Do not label it as glucose.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/37-3-regulation-of-body-processes
- https://openstax.org/books/biology-2e/pages/9-1-signaling-molecules-and-cellular-receptors

## How to build it

1. Run `npm run new-scene -- insulin-signaling-glut4`. It copies the template to `src/scenes/insulin-signaling-glut4/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- insulin-signaling-glut4` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- insulin-signaling-glut4 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- insulin-signaling-glut4`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `insulin-signaling-glut4` and chapter `signals`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
