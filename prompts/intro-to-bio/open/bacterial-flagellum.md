---
slug: bacterial-flagellum
title: The motor that lets bacteria swim
chapter: microbes
summary: Chase a swimming bacterium to the rotating motor at the base of its tail.
issue: 39
lectures: []
keywords: ["flagellum", "rotary motor", "flagellin", "chemotaxis", "proton motive force", "E. coli", "Salmonella"]
structures: ["7CGO", "1UCU"]
scales: [{"name": "Drop of pond water", "size": "1 mm", "sizeMeters": 0.001}, {"name": "Swimming bacterium", "size": "10 µm", "sizeMeters": 1e-05}, {"name": "Base of the tail", "size": "200 nm", "sizeMeters": 2e-07}, {"name": "Motor", "size": "45 nm", "sizeMeters": 4.5e-08}, {"name": "Filament wall", "size": "23 nm", "sizeMeters": 2.3e-08}]
---

# The motor that lets bacteria swim

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Chase a swimming bacterium to the rotating motor at the base of its tail.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Drop of pond water | 1 mm | Many small swimmers running and tumbling. |
| Swimming bacterium | 10 µm | One cell with its bundle of tails turning behind it. |
| Base of the tail | 200 nm | The filament, the hook and the rings in the cell envelope. |
| Motor | 45 nm | The motor and hook from 7CGO. |
| Filament wall | 23 nm | Flagellin subunits stacked in a tube, from 1UCU. |

**The moment.** Near the end something happens: the motor turns one way and the cell runs, flips direction and the bundle flies apart, and the cell tumbles. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [7CGO](https://www.rcsb.org/structure/7CGO) | Cryo-EM structure of the flagellar motor-hook complex from Salmonella | Salmonella enterica subsp. enterica serovar Typhimurium str. LT2 | 3.9 Å | [doi:10.1016/j.cell.2021.03.057](https://doi.org/10.1016/j.cell.2021.03.057) |
| [1UCU](https://www.rcsb.org/structure/1UCU) | R-type straight flagellar filament made of full-length flagellin | Salmonella enterica subsp. enterica serovar Typhimurium | 4 Å | [doi:10.1038/nature01830](https://doi.org/10.1038/nature01830) |

UniProt entries for the proteins in them:

- 7CGO: [P0A1I7](https://www.uniprot.org/uniprotkb/P0A1I7/entry), [P0A1J1](https://www.uniprot.org/uniprotkb/P0A1J1/entry), [P0A1J3](https://www.uniprot.org/uniprotkb/P0A1J3/entry), [P0A1L5](https://www.uniprot.org/uniprotkb/P0A1L5/entry), [P0A1N8](https://www.uniprot.org/uniprotkb/P0A1N8/entry), [P15928](https://www.uniprot.org/uniprotkb/P15928/entry), [P15930](https://www.uniprot.org/uniprotkb/P15930/entry), [P16323](https://www.uniprot.org/uniprotkb/P16323/entry) and 4 more on the entry page
- 1UCU: [P06179](https://www.uniprot.org/uniprotkb/P06179/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

This lesson goes beyond the 7.016 lectures. It must show the full story in the table above, ending with the moment.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The motor runs on an ion flow, not directly on ATP.
- The filament is a stiff corkscrew that turns. It does not wave like a sperm tail.
- Both structures are from Salmonella. Say so.
- The filament grows at its far end, fed through its hollow core.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells
- https://openstax.org/books/biology-2e/pages/22-2-structure-of-prokaryotes-bacteria-and-archaea

## How to build it

1. Run `npm run new-scene -- bacterial-flagellum`. It copies the template to `src/scenes/bacterial-flagellum/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- bacterial-flagellum` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- bacterial-flagellum 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- bacterial-flagellum`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `bacterial-flagellum` and chapter `microbes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
