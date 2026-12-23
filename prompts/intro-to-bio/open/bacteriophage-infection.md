---
slug: bacteriophage-infection
title: A virus that lands like a spacecraft
chapter: microbes
summary: A phage touches down on a bacterium, contracts its tail and sends in its DNA.
issue: 36
lectures: [7, 33]
keywords: ["bacteriophage", "T4", "phage", "capsid", "tail", "E. coli", "Hershey Chase", "DNA injection"]
structures: ["5IV5", "5IV7"]
scales: [{"name": "Colony with plaques", "size": "5 mm", "sizeMeters": 0.005}, {"name": "Bacteria under attack", "size": "5 µm", "sizeMeters": 5e-06}, {"name": "One phage", "size": "200 nm", "sizeMeters": 2e-07}, {"name": "Baseplate", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "Needle through the wall", "size": "10 nm", "sizeMeters": 1e-08}]
---

# A virus that lands like a spacecraft

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. A phage touches down on a bacterium, contracts its tail and sends in its DNA.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Colony with plaques | 5 mm | A lawn of bacteria with clear round holes. |
| Bacteria under attack | 5 µm | Rods with small phages on their surface. |
| One phage | 200 nm | T4 with its long head, tail and six legs. |
| Baseplate | 50 nm | The six-sided plate from 5IV5, ready to fire. |
| Needle through the wall | 10 nm | The central spike crossing the outer membrane. |

**The moment.** Near the end something happens: the legs find the surface, the plate changes shape from 5IV5 to 5IV7, the tail contracts and DNA flows in. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5IV5](https://www.rcsb.org/structure/5IV5) | Cryo-electron microscopy structure of the hexagonal pre-attachment T4 baseplate-tail tube complex | Tequatrovirus T4 | 4.11 Å | [doi:10.1038/nature17971](https://doi.org/10.1038/nature17971) |
| [5IV7](https://www.rcsb.org/structure/5IV7) | Cryo-electron microscopy structure of the star-shaped, hubless post-attachment T4 baseplate | Tequatrovirus T4 | 6.77 Å | [doi:10.1038/nature17971](https://doi.org/10.1038/nature17971) |

UniProt entries for the proteins in them:

- 5IV5: [P09425](https://www.uniprot.org/uniprotkb/P09425/entry), [P10927](https://www.uniprot.org/uniprotkb/P10927/entry), [P10928](https://www.uniprot.org/uniprotkb/P10928/entry), [P10929](https://www.uniprot.org/uniprotkb/P10929/entry), [P10930](https://www.uniprot.org/uniprotkb/P10930/entry), [P13333](https://www.uniprot.org/uniprotkb/P13333/entry), [P13339](https://www.uniprot.org/uniprotkb/P13339/entry), [P13341](https://www.uniprot.org/uniprotkb/P13341/entry) and 7 more on the entry page
- 5IV7: [P09425](https://www.uniprot.org/uniprotkb/P09425/entry), [P10927](https://www.uniprot.org/uniprotkb/P10927/entry), [P10928](https://www.uniprot.org/uniprotkb/P10928/entry), [P10929](https://www.uniprot.org/uniprotkb/P10929/entry), [P16011](https://www.uniprot.org/uniprotkb/P16011/entry), [P19060](https://www.uniprot.org/uniprotkb/P19060/entry), [P19061](https://www.uniprot.org/uniprotkb/P19061/entry), [P19062](https://www.uniprot.org/uniprotkb/P19062/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 7, replication](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-7-replication/):

- [ ] Radioactive labels showed that DNA, not protein, is the genetic material.

From [lecture 33, viruses and efflux pumps](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-33-anti-virals/):

- [ ] Viruses pack a genome in a symmetric protein shell.
- [ ] Viruses use the host's machinery to copy themselves.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Only DNA goes in; the protein shell stays outside. That is what Hershey and Chase showed.
- T4 has six long tail fibers and six short ones.
- Phages infect bacteria, not human cells.
- The sheath contracts. The inner tube does not.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/21-1-viral-evolution-morphology-and-classification
- https://openstax.org/books/biology-2e/pages/21-2-virus-infections-and-hosts

## How to build it

1. Run `npm run new-scene -- bacteriophage-infection`. It copies the template to `src/scenes/bacteriophage-infection/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- bacteriophage-infection` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- bacteriophage-infection 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- bacteriophage-infection`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `bacteriophage-infection` and chapter `microbes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
