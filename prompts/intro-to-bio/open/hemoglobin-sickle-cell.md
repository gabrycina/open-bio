---
slug: hemoglobin-sickle-cell
title: One letter of DNA that bends a blood cell
chapter: molecules
summary: Follow one changed amino acid from a sickled red cell to the sticky patch that causes it.
issue: 3
lectures: [3, 4, 5, 10]
keywords: ["hemoglobin", "sickle cell", "valine", "glutamic acid", "heme", "oxygen", "fiber", "quaternary structure", "malaria"]
structures: ["2HBS", "2DN1", "2DN2"]
scales: [{"name": "Small blood vessel", "size": "30 µm", "sizeMeters": 3e-05}, {"name": "Sickled red cell", "size": "8 µm", "sizeMeters": 8e-06}, {"name": "Hemoglobin fibers", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Two hemoglobins", "size": "10 nm", "sizeMeters": 1e-08}, {"name": "Sticky patch", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# One letter of DNA that bends a blood cell

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow one changed amino acid from a sickled red cell to the sticky patch that causes it.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Small blood vessel | 30 µm | Round red cells passing in line, with stiff curved cells caught at a branch. |
| Sickled red cell | 8 µm | One long curved cell beside a normal disc. |
| Hemoglobin fibers | 100 nm | Bundles of long twisted fibers pushing the membrane out. |
| Two hemoglobins | 10 nm | Neighboring tetramers from 2HBS touching side by side. |
| Sticky patch | 1.5 nm | Valine 6 of one molecule tucked into an oily pocket of the next. |

**The moment.** Near the end something happens: oxygen leaves, the hemoglobin changes shape (2DN1 to 2DN2), and the valine finds its pocket. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [2HBS](https://www.rcsb.org/structure/2HBS) | The high resolution crystal structure of deoxyhemoglobin s | Homo sapiens | 2.05 Å | [doi:10.1006/jmbi.1997.1253](https://doi.org/10.1006/jmbi.1997.1253) |
| [2DN1](https://www.rcsb.org/structure/2DN1) | 1.25A resolution crystal structure of human hemoglobin in the oxy form | Homo sapiens | 1.25 Å | [doi:10.1016/j.jmb.2006.05.036](https://doi.org/10.1016/j.jmb.2006.05.036) |
| [2DN2](https://www.rcsb.org/structure/2DN2) | 1.25A resolution crystal structure of human hemoglobin in the deoxy form | Homo sapiens | 1.25 Å | [doi:10.1016/j.jmb.2006.05.036](https://doi.org/10.1016/j.jmb.2006.05.036) |

UniProt entries for the proteins in them:

- 2HBS: [P68871](https://www.uniprot.org/uniprotkb/P68871/entry), [P69905](https://www.uniprot.org/uniprotkb/P69905/entry)
- 2DN1: [P68871](https://www.uniprot.org/uniprotkb/P68871/entry), [P69905](https://www.uniprot.org/uniprotkb/P69905/entry)
- 2DN2: [P68871](https://www.uniprot.org/uniprotkb/P68871/entry), [P69905](https://www.uniprot.org/uniprotkb/P69905/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 3, amino acids, peptides and proteins](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-3-structures-of-amino-acids-peptides-and-proteins/):

- [ ] Structure builds from primary to secondary, tertiary and quaternary.

From [lecture 4, enzymes and hemoglobin](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-4-enzymes-and-metabolism/):

- [ ] Hemoglobin is a tetramer that carries oxygen in red cells.
- [ ] A single glutamic acid to valine change makes a sticky patch and sickles cells.
- [ ] Sickle trait persists where malaria is common.

From [lecture 5, carbohydrates and metabolism](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-5-carbohydrates-and-glycoproteins/):

- [ ] Blood groups are small sugar differences on red cell surfaces.

From [lecture 10, translation](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-10-translation/):

- [ ] Missense and nonsense mutations change or cut short a protein.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The change is in the beta chain: glutamic acid 6 becomes valine.
- Fibers form when oxygen is low, not all the time.
- Heme sits inside each chain and there are four of them.
- Sickle fibers have 14 strands; if you draw fewer, say so.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/39-4-transport-of-gases-in-human-bodily-fluids

## How to build it

1. Run `npm run new-scene -- hemoglobin-sickle-cell`. It copies the template to `src/scenes/hemoglobin-sickle-cell/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- hemoglobin-sickle-cell` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- hemoglobin-sickle-cell 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- hemoglobin-sickle-cell`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `hemoglobin-sickle-cell` and chapter `molecules`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
