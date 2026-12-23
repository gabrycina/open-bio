---
slug: tumor-invasion-her2
title: How a tumor breaks loose
chapter: cancer
summary: Watch cells let go of their neighbors and crawl, and see an antibody stop one kind of growth signal.
issue: 29
lectures: [21, 26]
keywords: ["metastasis", "E-cadherin", "integrin", "EMT", "HER2", "trastuzumab", "Herceptin", "breast cancer", "actin"]
structures: ["1N8Z", "3Q2V", "1JV2"]
scales: [{"name": "Breast duct with a tumor", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Invading front", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Crawling cell", "size": "15 µm", "sizeMeters": 1.5e-05}, {"name": "Cell contact", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "HER2 and the antibody", "size": "12 nm", "sizeMeters": 1.2e-08}]
---

# How a tumor breaks loose

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Watch cells let go of their neighbors and crawl, and see an antibody stop one kind of growth signal.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Breast duct with a tumor | 1 mm | A milk duct with cells filling it and pushing at its edge. |
| Invading front | 50 µm | A few cells slipping through a gap into the fibers around them. |
| Crawling cell | 15 µm | One cell with a flat front edge and gripping points. |
| Cell contact | 50 nm | Cadherins (3Q2V) between neighbors, some letting go, and integrins on matrix. |
| HER2 and the antibody | 12 nm | The HER2 outer part held by trastuzumab, from 1N8Z. |

**The moment.** Near the end something happens: one cell releases its neighbors, reaches forward, grips and pulls itself through the gap. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1N8Z](https://www.rcsb.org/structure/1N8Z) | Crystal structure of extracellular domain of human HER2 complexed with Herceptin Fab | Mus musculus, Homo sapiens | 2.52 Å | [doi:10.1038/nature01392](https://doi.org/10.1038/nature01392) |
| [3Q2V](https://www.rcsb.org/structure/3Q2V) | Crystal structure of mouse E-cadherin ectodomain | Mus musculus | 3.4 Å | [doi:10.1016/j.str.2010.11.016](https://doi.org/10.1016/j.str.2010.11.016) |
| [1JV2](https://www.rcsb.org/structure/1JV2) | Crystal structure of the extracellular segment of integrin alphavbeta3 | Homo sapiens | 3.1 Å | [doi:10.1126/science.1064535](https://doi.org/10.1126/science.1064535) |

UniProt entries for the proteins in them:

- 1N8Z: [P04626](https://www.uniprot.org/uniprotkb/P04626/entry)
- 3Q2V: [P09803](https://www.uniprot.org/uniprotkb/P09803/entry)
- 1JV2: [P05106](https://www.uniprot.org/uniprotkb/P05106/entry), [P06756](https://www.uniprot.org/uniprotkb/P06756/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 21, signaling pathways](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-21-cell-signaling-22014examples/):

- [ ] Receptor tyrosine kinases pair up and phosphorylate each other.

From [lecture 26, invasion and new therapies](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-26-cancer-2/):

- [ ] Tumor cells ignore the need for growth and survival signals.
- [ ] Cells loosen E-cadherin contacts and turn migratory.
- [ ] Actin pushes the front edge and integrins grip the matrix.
- [ ] Some tumors depend on HER2, and an antibody can target it.
- [ ] Releasing brakes on immune cells can fight tumors.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Not every tumor has extra HER2. Say that this is one group of breast cancers.
- Trastuzumab binds the part of HER2 nearest the membrane.
- Losing E-cadherin loosens cells; integrins hold them to the matrix.
- Invading is not yet metastasis. The cell must also travel and grow elsewhere.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/10-4-cancer-and-the-cell-cycle
- https://openstax.org/books/biology-2e/pages/9-3-response-to-the-signal

## How to build it

1. Run `npm run new-scene -- tumor-invasion-her2`. It copies the template to `src/scenes/tumor-invasion-her2/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- tumor-invasion-her2` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- tumor-invasion-her2 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- tumor-invasion-her2`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `tumor-invasion-her2` and chapter `cancer`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
