---
slug: complement-attack
title: The proteins that punch holes in bacteria
chapter: immunity
summary: Blood carries a trap. See it tag a bacterium and drill a ring-shaped pore.
issue: 34
lectures: [30]
keywords: ["complement", "C3b", "membrane attack complex", "innate immunity", "opsonization", "perforin", "lysis"]
structures: ["2I07", "6H04"]
scales: [{"name": "Bacteria in blood", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "One bacterium", "size": "2 µm", "sizeMeters": 2e-06}, {"name": "Tagged surface", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Attack complex", "size": "25 nm", "sizeMeters": 2.5e-08}, {"name": "Inside the pore", "size": "10 nm", "sizeMeters": 1e-08}]
---

# The proteins that punch holes in bacteria

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Blood carries a trap. See it tag a bacterium and drill a ring-shaped pore.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Bacteria in blood | 50 µm | A few rods among red cells. |
| One bacterium | 2 µm | A cell with its surface turning speckled as tags land. |
| Tagged surface | 100 nm | C3b molecules fixed all over the outer membrane. |
| Attack complex | 25 nm | The ring from 6H04 standing in the membrane. |
| Inside the pore | 10 nm | The barrel wall with water streaming through. |

**The moment.** Near the end something happens: one tag calls more tags, the ring closes piece by piece, and the membrane leaks. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [2I07](https://www.rcsb.org/structure/2I07) | Human Complement Component C3b | Homo sapiens | 4 Å | [doi:10.1038/nature05172](https://doi.org/10.1038/nature05172) |
| [6H04](https://www.rcsb.org/structure/6H04) | Closed conformation of the Membrane Attack Complex | Homo sapiens | 5.6 Å | [doi:10.1038/s41467-018-07653-5](https://doi.org/10.1038/s41467-018-07653-5) |

UniProt entries for the proteins in them:

- 2I07: [P01024](https://www.uniprot.org/uniprotkb/P01024/entry)
- 6H04: [P01031](https://www.uniprot.org/uniprotkb/P01031/entry), [P02748](https://www.uniprot.org/uniprotkb/P02748/entry), [P07357](https://www.uniprot.org/uniprotkb/P07357/entry), [P07358](https://www.uniprot.org/uniprotkb/P07358/entry), [P07360](https://www.uniprot.org/uniprotkb/P07360/entry), [P10643](https://www.uniprot.org/uniprotkb/P10643/entry), [P13671](https://www.uniprot.org/uniprotkb/P13671/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 30, innate and adaptive immunity](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-30-immunology-12014diversity-specificity-and-b-cells/):

- [ ] Innate immunity is immediate; adaptive immunity learns and remembers.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The pore works on bacteria with an outer membrane (Gram-negative). Thick-walled ones resist it.
- C3b also marks bacteria for white cells to eat, often the more important job.
- 2I07 is human C3b by itself, without the surface it is fixed to. The bond to the surface is modelled.
- Our own cells carry proteins that stop the ring forming.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/42-1-innate-immune-response

## How to build it

1. Run `npm run new-scene -- complement-attack`. It copies the template to `src/scenes/complement-attack/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- complement-attack` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- complement-attack 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- complement-attack`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `complement-attack` and chapter `immunity`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
