---
slug: bcr-abl-imatinib
title: The first drug aimed at one cancer mistake
chapter: cancer
summary: Two chromosomes swap ends, a stuck enzyme is born, and a small pill fits its lock.
issue: 30
lectures: [25, 26]
keywords: ["leukemia", "CML", "BCR-ABL", "imatinib", "Gleevec", "kinase inhibitor", "Philadelphia chromosome", "translocation"]
structures: ["1IEP"]
scales: [{"name": "Blood smear", "size": "100 µm", "sizeMeters": 0.0001}, {"name": "White blood cell", "size": "12 µm", "sizeMeters": 1.2e-05}, {"name": "Swapped chromosomes", "size": "2 µm", "sizeMeters": 2e-06}, {"name": "ABL kinase", "size": "6 nm", "sizeMeters": 6e-09}, {"name": "Imatinib in the pocket", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# The first drug aimed at one cancer mistake

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Two chromosomes swap ends, a stuck enzyme is born, and a small pill fits its lock.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Blood smear | 100 µm | Far too many white cells among the red. |
| White blood cell | 12 µm | One cell with a lobed nucleus. |
| Swapped chromosomes | 2 µm | Chromosomes 9 and 22 with their ends exchanged. |
| ABL kinase | 6 nm | The enzyme from 1IEP with its two lobes. |
| Imatinib in the pocket | 1.5 nm | The drug lying deep in the cleft and holding the enzyme shut. |

**The moment.** Near the end something happens: the drug slides in, ATP can no longer bind, and the signal stops. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1IEP](https://www.rcsb.org/structure/1IEP) | Crystal structure of the c-abl kinase domain in complex with sti-571 | Mus musculus | 2.1 Å | [PubMed 12154025](https://pubmed.ncbi.nlm.nih.gov/12154025/) |

UniProt entries for the proteins in them:

- 1IEP: [P00520](https://www.uniprot.org/uniprotkb/P00520/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 25, cancer genes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-25-cancer-1/):

- [ ] Oncogenes push growth when switched on.
- [ ] BCR-ABL is a stuck-on kinase that imatinib blocks.

From [lecture 26, invasion and new therapies](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-26-cancer-2/):

- [ ] Releasing brakes on immune cells can fight tumors.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- 1IEP is the mouse ABL kinase domain with imatinib. Say so.
- Imatinib binds the inactive shape of the enzyme.
- The fusion joins BCR on chromosome 22 with ABL on chromosome 9.
- A single changed amino acid, such as T315I, can block the drug.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/10-4-cancer-and-the-cell-cycle
- https://openstax.org/books/biology-2e/pages/13-2-chromosomal-basis-of-inherited-disorders

## How to build it

1. Run `npm run new-scene -- bcr-abl-imatinib`. It copies the template to `src/scenes/bcr-abl-imatinib/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- bcr-abl-imatinib` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- bcr-abl-imatinib 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- bcr-abl-imatinib`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `bcr-abl-imatinib` and chapter `cancer`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
