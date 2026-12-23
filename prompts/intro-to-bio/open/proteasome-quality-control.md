---
slug: proteasome-quality-control
title: The shredder that keeps a cell clean
chapter: genes
summary: Follow a badly folded protein as it is tagged, unfolded and cut into pieces.
issue: 13
lectures: [19, 20, 23]
keywords: ["ubiquitin", "proteasome", "chaperone", "misfolded protein", "prion", "degradation", "ATP"]
structures: ["5GJR", "1UBQ"]
scales: [{"name": "Cell", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Crowded cytoplasm", "size": "150 nm", "sizeMeters": 1.5e-07}, {"name": "Proteasome", "size": "45 nm", "sizeMeters": 4.5e-08}, {"name": "Tagged protein", "size": "10 nm", "sizeMeters": 1e-08}, {"name": "Cutting chamber", "size": "3 nm", "sizeMeters": 3e-09}]
---

# The shredder that keeps a cell clean

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow a badly folded protein as it is tagged, unfolded and cut into pieces.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Cell | 20 µm | A cell with a few bright clumps of misfolded protein. |
| Crowded cytoplasm | 150 nm | Proteins jostling, with one that has lost its shape. |
| Proteasome | 45 nm | The long barrel with its caps, from 5GJR. |
| Tagged protein | 10 nm | A chain of ubiquitins hooked onto the misfolded protein at the cap. |
| Cutting chamber | 3 nm | The unfolded thread passing cutting sites that face inward. |

**The moment.** Near the end something happens: the cap pulls on the tagged protein, it unravels, and short peptides come out. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5GJR](https://www.rcsb.org/structure/5GJR) | An atomic structure of the human 26S proteasome | Homo sapiens | 3.5 Å | [doi:10.1038/nsmb.3273](https://doi.org/10.1038/nsmb.3273) |
| [1UBQ](https://www.rcsb.org/structure/1UBQ) | Structure of ubiquitin refined at 1.8 angstroms resolution | Homo sapiens | 1.8 Å | [doi:10.1016/0022-2836(87)90679-6](https://doi.org/10.1016/0022-2836(87)90679-6) |

UniProt entries for the proteins in them:

- 5GJR: [O00231](https://www.uniprot.org/uniprotkb/O00231/entry), [O00232](https://www.uniprot.org/uniprotkb/O00232/entry), [O00487](https://www.uniprot.org/uniprotkb/O00487/entry), [O14818](https://www.uniprot.org/uniprotkb/O14818/entry), [O43242](https://www.uniprot.org/uniprotkb/O43242/entry), [P17980](https://www.uniprot.org/uniprotkb/P17980/entry), [P20618](https://www.uniprot.org/uniprotkb/P20618/entry), [P25786](https://www.uniprot.org/uniprotkb/P25786/entry) and 24 more on the entry page
- 1UBQ: [P0CG48](https://www.uniprot.org/uniprotkb/P0CG48/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 19, protein traffic](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-19-cell-trafficking-and-protein-localization/):

- [ ] Lipid tags, phosphates and ubiquitin change where a protein goes.

From [lecture 20, protein quality and signaling basics](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-20-cell-signaling-12014overview/):

- [ ] Chaperones help proteins fold.
- [ ] Ubiquitin tags misfolded proteins for the proteasome.
- [ ] Misfolded proteins that spread cause disease such as prion disorders.

From [lecture 23, the cell cycle](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-23-cell-cycle-and-checkpoints/):

- [ ] Destroying cyclin through ubiquitin drives the cycle forward.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Ubiquitin is recycled, not destroyed with the target.
- The cutting sites are inside the barrel, so loose proteins are safe.
- Unfolding costs ATP.
- Prion disease is about shape spreading, not about a virus.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/15-5-ribosomes-and-protein-synthesis

## How to build it

1. Run `npm run new-scene -- proteasome-quality-control`. It copies the template to `src/scenes/proteasome-quality-control/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- proteasome-quality-control` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- proteasome-quality-control 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- proteasome-quality-control`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `proteasome-quality-control` and chapter `genes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
