---
slug: cardiac-action-potential
title: What sets the beat of a heart
chapter: nerves
summary: Follow one heartbeat from the whole heart to the three channels that shape it.
issue: 24
lectures: [22]
keywords: ["heart", "cardiac action potential", "Nav1.5", "hERG", "calcium", "pacemaker", "arrhythmia", "gap junction"]
structures: ["6LQA", "5VA1"]
scales: [{"name": "Heart", "size": "12 cm", "sizeMeters": 0.12}, {"name": "Heart muscle", "size": "200 µm", "sizeMeters": 0.0002}, {"name": "Cell junction", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Membrane with channels", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "hERG channel", "size": "11 nm", "sizeMeters": 1.1e-08}, {"name": "Pore a drug can block", "size": "2 nm", "sizeMeters": 2e-09}]
---

# What sets the beat of a heart

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow one heartbeat from the whole heart to the three channels that shape it.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Heart | 12 cm | A beating heart with the pulse of voltage sweeping over it. |
| Heart muscle | 200 µm | Branching cells joined end to end. |
| Cell junction | 20 µm | The stepped border between two cells where current passes. |
| Membrane with channels | 50 nm | Sodium, calcium and potassium channels in one patch. |
| hERG channel | 11 nm | The potassium channel from 5VA1 that ends the beat. |
| Pore a drug can block | 2 nm | The wide cavity below the filter where many drugs get stuck. |

**The moment.** Near the end something happens: voltage jumps, holds on a plateau while calcium enters, then falls as potassium leaves. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6LQA](https://www.rcsb.org/structure/6LQA) | voltage-gated sodium channel Nav1.5 with quinidine | Homo sapiens | 3.3 Å | [doi:10.1002/anie.202102196](https://doi.org/10.1002/anie.202102196) |
| [5VA1](https://www.rcsb.org/structure/5VA1) | Cryo-EM structure of the human ether-a-go-go related K+ channel | Homo sapiens | 3.7 Å | [doi:10.1016/j.cell.2017.03.048](https://doi.org/10.1016/j.cell.2017.03.048) |

UniProt entries for the proteins in them:

- 6LQA: [Q14524](https://www.uniprot.org/uniprotkb/Q14524/entry)
- 5VA1: [Q12809](https://www.uniprot.org/uniprotkb/Q12809/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 22, neurons and action potentials](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-22-neurons-action-potential-and-optogenetics/):

- [ ] Voltage-gated sodium channels open at threshold and depolarize the membrane.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The heart cell pulse lasts about 200 to 300 milliseconds, far longer than in a nerve.
- The plateau is calcium in balanced against potassium out.
- The beat starts in pacemaker cells, not from a nerve.
- Nav1.5 starts the pulse, hERG helps end it. Do not swap their roles.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/40-3-mammalian-heart-and-blood-vessels

## How to build it

1. Run `npm run new-scene -- cardiac-action-potential`. It copies the template to `src/scenes/cardiac-action-potential/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- cardiac-action-potential` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- cardiac-action-potential 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- cardiac-action-potential`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `cardiac-action-potential` and chapter `nerves`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
