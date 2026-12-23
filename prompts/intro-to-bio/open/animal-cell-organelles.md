---
slug: animal-cell-organelles
title: A tour of an animal cell
chapter: cells
summary: Fly from tissue into one cell and visit the rooms where it stores genes, makes proteins and burns fuel.
issue: 4
lectures: [1, 11, 19]
keywords: ["organelle", "nucleus", "mitochondrion", "endoplasmic reticulum", "Golgi", "cytoskeleton", "lysosome", "eukaryote"]
structures: ["4UG0", "5ARA", "3J6F"]
scales: [{"name": "Tissue", "size": "200 µm", "sizeMeters": 0.0002}, {"name": "Whole cell", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Around the nucleus", "size": "5 µm", "sizeMeters": 5e-06}, {"name": "Golgi and vesicles", "size": "1 µm", "sizeMeters": 1e-06}, {"name": "Crowded cytoplasm", "size": "50 nm", "sizeMeters": 5e-08}]
---

# A tour of an animal cell

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Fly from tissue into one cell and visit the rooms where it stores genes, makes proteins and burns fuel.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Tissue | 200 µm | A sheet of neighboring cells of different shapes. |
| Whole cell | 20 µm | One cell with a see-through membrane and every organelle in a believable place and number. |
| Around the nucleus | 5 µm | The nuclear envelope with its pores running into the rough endoplasmic reticulum. |
| Golgi and vesicles | 1 µm | Stacked curved sacs with vesicles leaving one side. |
| Crowded cytoplasm | 50 nm | Ribosomes (4UG0), a microtubule (3J6F) and proteins packed close together. |

**The moment.** Near the end something happens: one vesicle buds from the endoplasmic reticulum and is followed to the Golgi. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [4UG0](https://www.rcsb.org/structure/4UG0) | Structure of the human 80s ribosome | Homo sapiens | 3.6 Å | [doi:10.1038/nature14427](https://doi.org/10.1038/nature14427) |
| [5ARA](https://www.rcsb.org/structure/5ARA) | Bovine mitochondrial ATP synthase state 1a | Bos taurus | 7.4 Å | [doi:10.7554/eLife.10180](https://doi.org/10.7554/eLife.10180) |
| [3J6F](https://www.rcsb.org/structure/3J6F) | Minimized average structure of GDP-bound dynamic microtubules | Sus scrofa | 4.9 Å | [doi:10.1016/j.cell.2014.03.053](https://doi.org/10.1016/j.cell.2014.03.053) |

UniProt entries for the proteins in them:

- 4UG0: [P08708](https://www.uniprot.org/uniprotkb/P08708/entry), [P08865](https://www.uniprot.org/uniprotkb/P08865/entry), [P15880](https://www.uniprot.org/uniprotkb/P15880/entry), [P18077](https://www.uniprot.org/uniprotkb/P18077/entry), [P18124](https://www.uniprot.org/uniprotkb/P18124/entry), [P18621](https://www.uniprot.org/uniprotkb/P18621/entry), [P23396](https://www.uniprot.org/uniprotkb/P23396/entry), [P26373](https://www.uniprot.org/uniprotkb/P26373/entry) and 67 more on the entry page
- 5ARA: [P00829](https://www.uniprot.org/uniprotkb/P00829/entry), [P00847](https://www.uniprot.org/uniprotkb/P00847/entry), [P02721](https://www.uniprot.org/uniprotkb/P02721/entry), [P05630](https://www.uniprot.org/uniprotkb/P05630/entry), [P05631](https://www.uniprot.org/uniprotkb/P05631/entry), [P05632](https://www.uniprot.org/uniprotkb/P05632/entry), [P13619](https://www.uniprot.org/uniprotkb/P13619/entry), [P13620](https://www.uniprot.org/uniprotkb/P13620/entry) and 3 more on the entry page
- 3J6F: [P02550](https://www.uniprot.org/uniprotkb/P02550/entry), [P02554](https://www.uniprot.org/uniprotkb/P02554/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 1, welcome and course overview](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-1-welcome-introduction-and-course-organization/):

- [ ] Life shares one chemistry and one ancestry, so model organisms teach us about ourselves.
- [ ] Biology spans sizes from molecules to cells to whole organisms.
- [ ] Non-covalent forces hold biological structures together.

From [lecture 11, cells and their parts](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-11-cells-the-simplest-functional-units/):

- [ ] Cells vary enormously in size and shape.
- [ ] Membranes divide a eukaryotic cell into compartments.
- [ ] Microtubules grow and shrink and can pull loads.

From [lecture 19, protein traffic](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-19-cell-trafficking-and-protein-localization/):

- [ ] Secreted and membrane proteins are made at the endoplasmic reticulum.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Cytoplasm is crowded. Do not show organelles floating in empty space.
- The outer nuclear membrane is continuous with the endoplasmic reticulum.
- Mitochondria form changing networks, not only beans.
- No cell wall and no chloroplast in an animal cell.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells
- https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins

## How to build it

1. Run `npm run new-scene -- animal-cell-organelles`. It copies the template to `src/scenes/animal-cell-organelles/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- animal-cell-organelles` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- animal-cell-organelles 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- animal-cell-organelles`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `animal-cell-organelles` and chapter `cells`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
