---
slug: penicillin-cell-wall
title: How penicillin breaks a bacterium
chapter: microbes
summary: See the mesh that keeps a bacterium from bursting, the drug that ruins it, and the change that beats the drug.
issue: 38
lectures: [32, 33]
keywords: ["penicillin", "antibiotic", "peptidoglycan", "cell wall", "MRSA", "resistance", "PBP2a", "efflux pump", "Gram stain"]
structures: ["1VQQ", "1MWU", "2DHH"]
scales: [{"name": "Petri dish", "size": "9 cm", "sizeMeters": 0.09}, {"name": "Cluster of bacteria", "size": "5 µm", "sizeMeters": 5e-06}, {"name": "Cell wall in section", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Wall-building enzyme", "size": "10 nm", "sizeMeters": 1e-08}, {"name": "Drug in the active site", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# How penicillin breaks a bacterium

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. See the mesh that keeps a bacterium from bursting, the drug that ruins it, and the change that beats the drug.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Petri dish | 9 cm | Bacteria covering a plate except around a paper disc. |
| Cluster of bacteria | 5 µm | Grape-like bunches of Staphylococcus. |
| Cell wall in section | 100 nm | A thick mesh outside a single membrane. |
| Wall-building enzyme | 10 nm | PBP2a from 1VQQ standing on the membrane. |
| Drug in the active site | 1.5 nm | Methicillin bound to the enzyme serine, from 1MWU. |

**The moment.** Near the end something happens: new links stop forming, the wall thins, water pushes in and the cell bursts. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1VQQ](https://www.rcsb.org/structure/1VQQ) | Structure of Penicillin binding protein 2a from methicillin resistant Staphylococcus aureus strain 27r at 1.80 A resolution | Staphylococcus aureus | 1.8 Å | [PubMed 12389036](https://pubmed.ncbi.nlm.nih.gov/12389036/) |
| [1MWU](https://www.rcsb.org/structure/1MWU) | Structure of methicillin acyl-Penicillin binding protein 2a from methicillin resistant Staphylococcus aureus strain 27r at 2.60 A resolution | Staphylococcus aureus | 2.6 Å | [PubMed 12389036](https://pubmed.ncbi.nlm.nih.gov/12389036/) |
| [2DHH](https://www.rcsb.org/structure/2DHH) | Crystal structure of a multidrug transporter reveal a functionally rotating mechanism | Escherichia coli | 2.8 Å | [doi:10.1038/nature05076](https://doi.org/10.1038/nature05076) |

UniProt entries for the proteins in them:

- 1VQQ: [Q93IC2](https://www.uniprot.org/uniprotkb/Q93IC2/entry)
- 1MWU: [Q93IC2](https://www.uniprot.org/uniprotkb/Q93IC2/entry)
- 2DHH: [P31224](https://www.uniprot.org/uniprotkb/P31224/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 32, bacteria and cell walls](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-32-infectious-disease-viruses/):

- [ ] A mesh of peptidoglycan stops bacteria from bursting.
- [ ] Gram stain tells thick walls from thin double-membrane ones.
- [ ] Penicillin and vancomycin block wall cross-links in different ways.
- [ ] Resistance evolves quickly under treatment.

From [lecture 33, viruses and efflux pumps](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-33-anti-virals/):

- [ ] Efflux pumps throw antibiotics back out.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- PBP2a is the resistant enzyme. It reacts with these drugs far too slowly, which is why MRSA survives.
- Penicillin acts on growing bacteria that are building wall.
- Human cells have no such wall, so they are spared.
- 2DHH is AcrB, an E. coli pump. It belongs to Gram-negative bacteria, not Staphylococcus.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/22-4-bacterial-diseases-in-humans
- https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells

## How to build it

1. Run `npm run new-scene -- penicillin-cell-wall`. It copies the template to `src/scenes/penicillin-cell-wall/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- penicillin-cell-wall` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- penicillin-cell-wall 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- penicillin-cell-wall`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `penicillin-cell-wall` and chapter `microbes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
