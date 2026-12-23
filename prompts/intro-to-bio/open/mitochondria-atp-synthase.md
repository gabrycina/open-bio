---
slug: mitochondria-atp-synthase
title: The spinning motor that powers you
chapter: energy
summary: Fall from a muscle into a mitochondrion and ride the rotor that makes ATP.
issue: 7
lectures: [4, 5, 11]
keywords: ["ATP", "ATP synthase", "proton gradient", "cristae", "rotor", "oxidative phosphorylation", "chemiosmosis"]
structures: ["5ARA", "6J5I"]
scales: [{"name": "Muscle fiber", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Mitochondrion", "size": "1.5 µm", "sizeMeters": 1.5e-06}, {"name": "Crista edge", "size": "150 nm", "sizeMeters": 1.5e-07}, {"name": "ATP synthase", "size": "22 nm", "sizeMeters": 2.2e-08}, {"name": "Where ATP is made", "size": "2 nm", "sizeMeters": 2e-09}]
---

# The spinning motor that powers you

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Fall from a muscle into a mitochondrion and ride the rotor that makes ATP.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Muscle fiber | 50 µm | A striped fiber with mitochondria packed between the stripes. |
| Mitochondrion | 1.5 µm | A cutaway with a smooth outer membrane and deeply folded inner one. |
| Crista edge | 150 nm | A sharp ridge of inner membrane lined with paired rows of ATP synthase. |
| ATP synthase | 22 nm | The whole machine from 6J5I or 5ARA: ring in the membrane, stalk, and head. |
| Where ATP is made | 2 nm | One catalytic site closing on ADP and phosphate and opening with ATP. |

**The moment.** Near the end something happens: protons pass through, the ring turns in clear steps, and the head releases ATP. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5ARA](https://www.rcsb.org/structure/5ARA) | Bovine mitochondrial ATP synthase state 1a | Bos taurus | 7.4 Å | [doi:10.7554/eLife.10180](https://doi.org/10.7554/eLife.10180) |
| [6J5I](https://www.rcsb.org/structure/6J5I) | Cryo-EM structure of the mammalian DP-state ATP synthase | Sus scrofa | 3.34 Å | [doi:10.1126/science.aaw4852](https://doi.org/10.1126/science.aaw4852) |

UniProt entries for the proteins in them:

- 5ARA: [P00829](https://www.uniprot.org/uniprotkb/P00829/entry), [P00847](https://www.uniprot.org/uniprotkb/P00847/entry), [P02721](https://www.uniprot.org/uniprotkb/P02721/entry), [P05630](https://www.uniprot.org/uniprotkb/P05630/entry), [P05631](https://www.uniprot.org/uniprotkb/P05631/entry), [P05632](https://www.uniprot.org/uniprotkb/P05632/entry), [P13619](https://www.uniprot.org/uniprotkb/P13619/entry), [P13620](https://www.uniprot.org/uniprotkb/P13620/entry) and 3 more on the entry page
- 6J5I: [A0A4X1TQQ5](https://www.uniprot.org/uniprotkb/A0A4X1TQQ5/entry), [A0A4X1VPE5](https://www.uniprot.org/uniprotkb/A0A4X1VPE5/entry), [A0A8D0MI69](https://www.uniprot.org/uniprotkb/A0A8D0MI69/entry), [A0A8D0YCC0](https://www.uniprot.org/uniprotkb/A0A8D0YCC0/entry), [A0A8D1FFA1](https://www.uniprot.org/uniprotkb/A0A8D1FFA1/entry), [A5GFX4](https://www.uniprot.org/uniprotkb/A5GFX4/entry), [K7GLT8](https://www.uniprot.org/uniprotkb/K7GLT8/entry), [P13618](https://www.uniprot.org/uniprotkb/P13618/entry) and 7 more on the entry page

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 4, enzymes and hemoglobin](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-4-enzymes-and-metabolism/):

- [ ] Free energy decides whether a reaction can run; enthalpy and entropy both count.

From [lecture 5, carbohydrates and metabolism](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-5-carbohydrates-and-glycoproteins/):

- [ ] Pulling product away drives an unfavorable reaction forward.

From [lecture 11, cells and their parts](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-11-cells-the-simplest-functional-units/):

- [ ] Mitochondria have their own DNA, fuse and divide, and pass from the mother.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Protons flow down their gradient from the space between membranes into the matrix.
- The heads point into the matrix.
- The rotor turns while the head is held still by the side stalk.
- Three ATP per full turn. The number of protons per turn depends on the ring size of the species you draw.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation

## How to build it

1. Run `npm run new-scene -- mitochondria-atp-synthase`. It copies the template to `src/scenes/mitochondria-atp-synthase/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- mitochondria-atp-synthase` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- mitochondria-atp-synthase 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- mitochondria-atp-synthase`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `mitochondria-atp-synthase` and chapter `energy`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
