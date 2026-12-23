---
slug: mitosis-spindle
title: How one cell pulls itself in two
chapter: heredity
summary: Watch chromosomes line up and split as a machine of tiny tubes pulls the copies apart.
issue: 15
lectures: [11, 12]
keywords: ["mitosis", "spindle", "microtubule", "kinetochore", "metaphase", "anaphase", "sister chromatid", "tubulin", "cytokinesis"]
structures: ["1JFF", "3J6F", "2VE7"]
scales: [{"name": "Dividing cell", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Lined-up chromosomes", "size": "8 µm", "sizeMeters": 8e-06}, {"name": "One chromosome", "size": "1.5 µm", "sizeMeters": 1.5e-06}, {"name": "Kinetochore", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Microtubule tip", "size": "25 nm", "sizeMeters": 2.5e-08}]
---

# How one cell pulls itself in two

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Watch chromosomes line up and split as a machine of tiny tubes pulls the copies apart.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Dividing cell | 20 µm | A rounded cell with the spindle stretched between two poles. |
| Lined-up chromosomes | 8 µm | Paired chromosomes on the middle plane, each held from both sides. |
| One chromosome | 1.5 µm | Two sister chromatids joined at the waist, with a bundle of tubes on each side. |
| Kinetochore | 100 nm | The contact patch where tubes push and pull. |
| Microtubule tip | 25 nm | The hollow tube (3J6F) with Ndc80 (2VE7) holding on as its end peels open. |

**The moment.** Near the end something happens: the last chromosome settles, the brake is released, and all sisters part at once. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1JFF](https://www.rcsb.org/structure/1JFF) | Refined structure of alpha-beta tubulin from zinc-induced sheets stabilized with taxol | Bos taurus | 3.5 Å | [doi:10.1006/jmbi.2001.5077](https://doi.org/10.1006/jmbi.2001.5077) |
| [3J6F](https://www.rcsb.org/structure/3J6F) | Minimized average structure of GDP-bound dynamic microtubules | Sus scrofa | 4.9 Å | [doi:10.1016/j.cell.2014.03.053](https://doi.org/10.1016/j.cell.2014.03.053) |
| [2VE7](https://www.rcsb.org/structure/2VE7) | Crystal structure of a bonsai version of the human Ndc80 complex | Homo sapiens | 2.88 Å | [doi:10.1016/J.CELL.2008.03.020](https://doi.org/10.1016/J.CELL.2008.03.020) |

UniProt entries for the proteins in them:

- 1JFF: [P81947](https://www.uniprot.org/uniprotkb/P81947/entry), [Q6B856](https://www.uniprot.org/uniprotkb/Q6B856/entry)
- 3J6F: [P02550](https://www.uniprot.org/uniprotkb/P02550/entry), [P02554](https://www.uniprot.org/uniprotkb/P02554/entry)
- 2VE7: [O14777](https://www.uniprot.org/uniprotkb/O14777/entry), [Q8NBT2](https://www.uniprot.org/uniprotkb/Q8NBT2/entry), [Q9BZD4](https://www.uniprot.org/uniprotkb/Q9BZD4/entry), [Q9HBM1](https://www.uniprot.org/uniprotkb/Q9HBM1/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 11, cells and their parts](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-11-cells-the-simplest-functional-units/):

- [ ] Microtubules grow and shrink and can pull loads.

From [lecture 12, cell division](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-12-genetics-12014cell-division-and-segregating-genetic-material/):

- [ ] Mitosis separates sister chromatids into identical daughters.
- [ ] Chromosomes line up at the metaphase plate.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Sister chromatids separate in mitosis; homologs do not pair.
- Tubes shorten mainly at the chromosome end while the coupler stays attached.
- A microtubule usually has 13 rows of tubulin.
- The nuclear envelope is gone at this stage in human cells.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle

## How to build it

1. Run `npm run new-scene -- mitosis-spindle`. It copies the template to `src/scenes/mitosis-spindle/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- mitosis-spindle` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- mitosis-spindle 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- mitosis-spindle`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `mitosis-spindle` and chapter `heredity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
