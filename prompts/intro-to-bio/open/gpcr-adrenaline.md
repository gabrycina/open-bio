---
slug: gpcr-adrenaline
title: Adrenaline at the door of a cell
chapter: signals
summary: A fright releases one small molecule. See how a cell feels it without letting it in.
issue: 19
lectures: [20, 21]
keywords: ["GPCR", "adrenaline", "epinephrine", "G protein", "cyclic AMP", "adenylyl cyclase", "amplification", "beta-2 adrenergic receptor"]
structures: ["3SN6"]
scales: [{"name": "Liver tissue", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "Liver cell", "size": "25 µm", "sizeMeters": 2.5e-05}, {"name": "Cell surface", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Receptor and G protein", "size": "12 nm", "sizeMeters": 1.2e-08}, {"name": "Binding pocket", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# Adrenaline at the door of a cell

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. A fright releases one small molecule. See how a cell feels it without letting it in.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Liver tissue | 500 µm | Liver cells along a blood channel as adrenaline washes past. |
| Liver cell | 25 µm | One cell with stores of glycogen. |
| Cell surface | 100 nm | Membrane dotted with receptors and G proteins. |
| Receptor and G protein | 12 nm | The complex from 3SN6 spanning the membrane. |
| Binding pocket | 1.5 nm | The small molecule held between the helices. |

**The moment.** Near the end something happens: the molecule settles, a helix swings out on the inside, and the G protein lets go of GDP. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [3SN6](https://www.rcsb.org/structure/3SN6) | Crystal structure of the beta2 adrenergic receptor-Gs protein complex | Bos taurus, Rattus norvegicus, Tequatrovirus T4 | 3.2 Å | [doi:10.1038/nature10361](https://doi.org/10.1038/nature10361) |

UniProt entries for the proteins in them:

- 3SN6: [P00720](https://www.uniprot.org/uniprotkb/P00720/entry), [P04896](https://www.uniprot.org/uniprotkb/P04896/entry), [P07550](https://www.uniprot.org/uniprotkb/P07550/entry), [P54311](https://www.uniprot.org/uniprotkb/P54311/entry), [P63212](https://www.uniprot.org/uniprotkb/P63212/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 20, protein quality and signaling basics](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-20-cell-signaling-12014overview/):

- [ ] Signals can act on the same cell, a neighbor or a distant organ.
- [ ] Steroids pass the membrane; most signals bind surface receptors.
- [ ] Good signaling is specific, amplified and switched off by feedback.

From [lecture 21, signaling pathways](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-21-cell-signaling-22014examples/):

- [ ] G proteins are switches: on with GTP, off with GDP.
- [ ] Seven-helix receptors activate trimeric G proteins.
- [ ] Adenylate cyclase makes cyclic AMP, which spreads the signal.
- [ ] Adrenaline ends in glucose release from glycogen.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- 3SN6 holds BI-167107, a laboratory activator, not adrenaline. Say so.
- The structure includes a nanobody and lysozyme used to hold it still. Remove them and note it.
- One receptor switches on many G proteins; that is where amplification starts.
- The hormone stays outside the cell.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/9-1-signaling-molecules-and-cellular-receptors
- https://openstax.org/books/biology-2e/pages/9-2-propagation-of-the-signal

## How to build it

1. Run `npm run new-scene -- gpcr-adrenaline`. It copies the template to `src/scenes/gpcr-adrenaline/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- gpcr-adrenaline` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- gpcr-adrenaline 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- gpcr-adrenaline`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `gpcr-adrenaline` and chapter `signals`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
