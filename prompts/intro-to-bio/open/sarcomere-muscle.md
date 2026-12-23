---
slug: sarcomere-muscle
title: What pulls when a muscle pulls
chapter: nerves
summary: Go from a biceps to the single molecular step that adds up to every movement.
issue: 23
lectures: []
keywords: ["muscle", "sarcomere", "actin", "myosin", "ATP", "power stroke", "contraction", "troponin", "calcium"]
structures: ["5H53", "6X5Z"]
scales: [{"name": "Muscle", "size": "5 cm", "sizeMeters": 0.05}, {"name": "Muscle fiber", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Sarcomere", "size": "2.2 µm", "sizeMeters": 2.2e-06}, {"name": "Myosin heads on actin", "size": "40 nm", "sizeMeters": 4e-08}, {"name": "One head", "size": "12 nm", "sizeMeters": 1.2e-08}]
---

# What pulls when a muscle pulls

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Go from a biceps to the single molecular step that adds up to every movement.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Muscle | 5 cm | A muscle and its tendon, with bundles visible. |
| Muscle fiber | 50 µm | One striped fiber with nuclei along its edge. |
| Sarcomere | 2.2 µm | One unit from Z-line to Z-line with thick and thin filaments. |
| Myosin heads on actin | 40 nm | Heads reaching across to the thin filament. |
| One head | 12 nm | Myosin gripping actin, from 5H53. |

**The moment.** Near the end something happens: ATP lets the head go, the head cocks, grips further along and swings, sliding the filament. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5H53](https://www.rcsb.org/structure/5H53) | The structure of rabbit skeletal muscle actomyosin rigor complex at 5.2 angstrom | Oryctolagus cuniculus | 5.2 Å | [doi:10.1038/ncomms13969](https://doi.org/10.1038/ncomms13969) |
| [6X5Z](https://www.rcsb.org/structure/6X5Z) | Bovine Cardiac Myosin in Complex with Chicken Skeletal Actin and Human Cardiac Tropomyosin in the Rigor State | Bos taurus, Homo sapiens, Gallus gallus | 4.24 Å | [doi:10.1016/j.bpj.2020.07.006](https://doi.org/10.1016/j.bpj.2020.07.006) |

UniProt entries for the proteins in them:

- 5H53: [P02602](https://www.uniprot.org/uniprotkb/P02602/entry), [P24732](https://www.uniprot.org/uniprotkb/P24732/entry), [P68135](https://www.uniprot.org/uniprotkb/P68135/entry), [Q9GJP9](https://www.uniprot.org/uniprotkb/Q9GJP9/entry)
- 6X5Z: [P09493](https://www.uniprot.org/uniprotkb/P09493/entry), [P68139](https://www.uniprot.org/uniprotkb/P68139/entry), [Q9BE39](https://www.uniprot.org/uniprotkb/Q9BE39/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

This lesson goes beyond the 7.016 lectures. It must show the full story in the table above, ending with the moment.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Filaments slide past each other. They do not shorten.
- ATP binding is what makes the head let go of actin.
- Calcium frees the binding sites by moving troponin and tropomyosin.
- Heads work out of step, so there is never a moment with no grip.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/38-4-muscle-contraction-and-locomotion

## How to build it

1. Run `npm run new-scene -- sarcomere-muscle`. It copies the template to `src/scenes/sarcomere-muscle/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- sarcomere-muscle` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- sarcomere-muscle 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- sarcomere-muscle`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `sarcomere-muscle` and chapter `nerves`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
