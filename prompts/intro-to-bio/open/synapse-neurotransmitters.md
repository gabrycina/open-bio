---
slug: synapse-neurotransmitters
title: How one nerve cell talks to the next
chapter: nerves
summary: Arrive at the end of a nerve and cross the narrow gap with a cloud of molecules.
issue: 22
lectures: [19, 22]
keywords: ["synapse", "neurotransmitter", "vesicle", "SNARE", "calcium", "glutamate", "AMPA receptor", "serotonin", "reuptake", "antidepressant"]
structures: ["1SFC", "3KG2", "5WEO", "6BQG"]
scales: [{"name": "Brain tissue", "size": "100 µm", "sizeMeters": 0.0001}, {"name": "Synapse", "size": "1 µm", "sizeMeters": 1e-06}, {"name": "Docked vesicle", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "Receptor across the gap", "size": "20 nm", "sizeMeters": 2e-08}, {"name": "Open pore", "size": "2 nm", "sizeMeters": 2e-09}]
---

# How one nerve cell talks to the next

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Arrive at the end of a nerve and cross the narrow gap with a cloud of molecules.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Brain tissue | 100 µm | A thicket of branches with one neuron picked out. |
| Synapse | 1 µm | A swollen end facing a small spine, full of vesicles. |
| Docked vesicle | 50 nm | A 40 nm vesicle held at the membrane by coiled SNARE proteins (1SFC). |
| Receptor across the gap | 20 nm | An AMPA receptor from 3KG2 in the facing membrane. |
| Open pore | 2 nm | Glutamate bound and the channel open, from 5WEO. |

**The moment.** Near the end something happens: calcium enters, the coils zip tight, the vesicle opens and its contents cross the gap. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1SFC](https://www.rcsb.org/structure/1SFC) | Neuronal synaptic fusion complex | Rattus norvegicus | 2.4 Å | [doi:10.1038/26412](https://doi.org/10.1038/26412) |
| [3KG2](https://www.rcsb.org/structure/3KG2) | AMPA subtype ionotropic glutamate receptor in complex with competitive antagonist ZK 200775 | Rattus norvegicus | 3.6 Å | [doi:10.1038/nature08624](https://doi.org/10.1038/nature08624) |
| [5WEO](https://www.rcsb.org/structure/5WEO) | Activated GluA2 complex bound to glutamate, cyclothiazide, and STZ in digitonin | Rattus norvegicus, Mus musculus | 4.2 Å | [doi:10.1038/nature23479](https://doi.org/10.1038/nature23479) |
| [6BQG](https://www.rcsb.org/structure/6BQG) | Crystal structure of 5-HT2C in complex with ergotamine | Homo sapiens, Escherichia coli | 3 Å | [doi:10.1016/j.cell.2018.01.001](https://doi.org/10.1016/j.cell.2018.01.001) |

UniProt entries for the proteins in them:

- 1SFC: [P32851](https://www.uniprot.org/uniprotkb/P32851/entry), [P60881](https://www.uniprot.org/uniprotkb/P60881/entry), [P63045](https://www.uniprot.org/uniprotkb/P63045/entry)
- 3KG2: [P19491](https://www.uniprot.org/uniprotkb/P19491/entry)
- 5WEO: [O88602](https://www.uniprot.org/uniprotkb/O88602/entry), [P19491](https://www.uniprot.org/uniprotkb/P19491/entry)
- 6BQG: [P0ABE7](https://www.uniprot.org/uniprotkb/P0ABE7/entry), [P28335](https://www.uniprot.org/uniprotkb/P28335/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 19, protein traffic](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-19-cell-trafficking-and-protein-localization/):

- [ ] Vesicles carry cargo between compartments.

From [lecture 22, neurons and action potentials](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-22-neurons-action-potential-and-optogenetics/):

- [ ] Calcium entry makes vesicles release neurotransmitter.
- [ ] Reuptake clears the cleft, and some antidepressants block it.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The gap is only about 20 nm wide.
- Calcium is the trigger; sodium only brought the pulse.
- Transmitter opens the receptor but does not pass through it.
- Glutamate and serotonin are different stories. If you show 6BQG, label its receptor and drug clearly.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/35-2-how-neurons-communicate

## How to build it

1. Run `npm run new-scene -- synapse-neurotransmitters`. It copies the template to `src/scenes/synapse-neurotransmitters/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- synapse-neurotransmitters` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- synapse-neurotransmitters 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- synapse-neurotransmitters`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `synapse-neurotransmitters` and chapter `nerves`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
