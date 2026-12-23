---
slug: antibody-antigen
title: How an antibody finds its target
chapter: immunity
summary: From a drop of serum to the fingertip loops that recognize one shape among billions.
issue: 33
lectures: [27, 30, 31]
keywords: ["antibody", "antigen", "epitope", "B cell", "immunoglobulin", "V(D)J recombination", "CDR", "vaccine", "affinity maturation"]
structures: ["1IGT", "1FDL"]
scales: [{"name": "Germinal center", "size": "300 µm", "sizeMeters": 0.0003}, {"name": "B cell", "size": "8 µm", "sizeMeters": 8e-06}, {"name": "Released antibodies", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "One antibody", "size": "15 nm", "sizeMeters": 1.5e-08}, {"name": "The fit", "size": "4 nm", "sizeMeters": 4e-09}, {"name": "Contact loops", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# How an antibody finds its target

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. From a drop of serum to the fingertip loops that recognize one shape among billions.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Germinal center | 300 µm | A crowded zone in a lymph node where B cells divide and compete. |
| B cell | 8 µm | One cell covered in copies of a single receptor. |
| Released antibodies | 100 nm | Antibodies drifting among other serum proteins. |
| One antibody | 15 nm | The whole molecule from 1IGT: two arms, a hinge and a stem. |
| The fit | 4 nm | An arm gripping lysozyme, from 1FDL. |
| Contact loops | 1.5 nm | Six loops touching the target with many small bonds. |

**The moment.** Near the end something happens: several antibodies brush past, one fits, and it stays. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1IGT](https://www.rcsb.org/structure/1IGT) | Structure of immunoglobulin | Mus musculus | 2.8 Å | [doi:10.1021/bi962514+](https://doi.org/10.1021/bi962514+) |
| [1FDL](https://www.rcsb.org/structure/1FDL) | Crystallographic refinement of the three-dimensional structure of the fab d1.3-lysozyme complex at 2.5-angstroms resolution | Mus musculus, Gallus gallus | 2.5 Å | [PubMed 1712773](https://pubmed.ncbi.nlm.nih.gov/1712773/) |

UniProt entries for the proteins in them:

- 1IGT: [P01863](https://www.uniprot.org/uniprotkb/P01863/entry)
- 1FDL: [P00698](https://www.uniprot.org/uniprotkb/P00698/entry), [P01837](https://www.uniprot.org/uniprotkb/P01837/entry), [P01868](https://www.uniprot.org/uniprotkb/P01868/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 27, fluorescence](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-27-visualizing-life2014dyes-and-stains/):

- [ ] Labeled antibodies show where a protein is.

From [lecture 30, innate and adaptive immunity](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-30-immunology-12014diversity-specificity-and-b-cells/):

- [ ] Innate immunity is immediate; adaptive immunity learns and remembers.
- [ ] An antibody has two heavy and two light chains with variable tips.
- [ ] Shuffled gene segments make huge antibody diversity.
- [ ] Vaccination began with cowpox against smallpox.

From [lecture 31, T cells and antibodies](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-31-immunology-22014memory-t-cells-and-autoimmunity/):

- [ ] Affinity maturation and class switching improve the response.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- 1IGT is a mouse antibody, and 1FDL is a mouse Fab on hen egg lysozyme. Say so.
- Each antibody has two identical arms.
- Variety is made by joining gene pieces before the target is ever met.
- The hinge is flexible. A stiff Y is a simplification.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/42-3-antibodies
- https://openstax.org/books/biology-2e/pages/42-2-adaptive-immune-response

## How to build it

1. Run `npm run new-scene -- antibody-antigen`. It copies the template to `src/scenes/antibody-antigen/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- antibody-antigen` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- antibody-antigen 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- antibody-antigen`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `antibody-antigen` and chapter `immunity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
