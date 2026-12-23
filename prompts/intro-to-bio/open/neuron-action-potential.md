---
slug: neuron-action-potential
title: The spark that runs along a nerve
chapter: nerves
summary: Ride an electrical pulse down an axon and through the gate that makes it.
issue: 21
lectures: [22]
keywords: ["action potential", "axon", "sodium channel", "Nav1.7", "potassium channel", "myelin", "node of Ranvier", "threshold", "membrane potential"]
structures: ["6J8J", "2R9R"]
scales: [{"name": "Nerve bundle", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "One neuron", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Gap in the myelin", "size": "2 µm", "sizeMeters": 2e-06}, {"name": "Membrane at the gap", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "Sodium channel", "size": "12 nm", "sizeMeters": 1.2e-08}, {"name": "The gate", "size": "2 nm", "sizeMeters": 2e-09}]
---

# The spark that runs along a nerve

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Ride an electrical pulse down an axon and through the gate that makes it.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Nerve bundle | 500 µm | A cut nerve with hundreds of wrapped axons. |
| One neuron | 50 µm | A cell body with branches and the start of a long axon. |
| Gap in the myelin | 2 µm | A node of Ranvier between two wrapped stretches. |
| Membrane at the gap | 50 nm | Sodium channels crowded together, potassium channels nearby. |
| Sodium channel | 12 nm | Nav1.7 from 6J8J seen from the side and from above. |
| The gate | 2 nm | The narrow part of the pore opening for sodium. |

**The moment.** Near the end something happens: the voltage rises past a threshold, sodium rushes in, then the gate plugs and potassium flows out. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6J8J](https://www.rcsb.org/structure/6J8J) | Structure of human voltage-gated sodium channel Nav1.7 in complex with auxiliary beta subunits, ProTx-II and tetrodotoxin (Y1755 down) | Homo sapiens | 3.2 Å | [doi:10.1126/science.aaw2493](https://doi.org/10.1126/science.aaw2493) |
| [2R9R](https://www.rcsb.org/structure/2R9R) | Shaker family voltage dependent potassium channel (kv1.2-kv2.1 paddle chimera channel) in association with beta subunit | Rattus norvegicus | 2.4 Å | [doi:10.1038/nature06265](https://doi.org/10.1038/nature06265) |

UniProt entries for the proteins in them:

- 6J8J: [O60939](https://www.uniprot.org/uniprotkb/O60939/entry), [Q07699](https://www.uniprot.org/uniprotkb/Q07699/entry), [Q15858](https://www.uniprot.org/uniprotkb/Q15858/entry)
- 2R9R: [P62483](https://www.uniprot.org/uniprotkb/P62483/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 22, neurons and action potentials](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-22-neurons-action-potential-and-optogenetics/):

- [ ] Pumps and channels keep the inside of a resting neuron negative.
- [ ] Voltage-gated sodium channels open at threshold and depolarize the membrane.
- [ ] The signal travels one way along the axon.
- [ ] Myelin speeds the signal; losing it causes multiple sclerosis.
- [ ] Light-gated channels let researchers trigger neurons.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Sodium flows in first, potassium flows out second.
- Only a tiny share of the ions moves during one pulse.
- The pulse cannot turn back because the channels behind it are plugged for a moment.
- The pulse is remade at each gap. Between gaps the change in voltage spreads passively.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate

## How to build it

1. Run `npm run new-scene -- neuron-action-potential`. It copies the template to `src/scenes/neuron-action-potential/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- neuron-action-potential` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- neuron-action-potential 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- neuron-action-potential`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `neuron-action-potential` and chapter `nerves`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
