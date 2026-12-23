---
slug: dna-damage-repair
title: Fixing DNA before it matters
chapter: genes
summary: See what sunlight does to a skin cell, and how a repair crew cuts out the damage.
issue: 10
lectures: [8, 23]
keywords: ["DNA repair", "ultraviolet", "thymine dimer", "nucleotide excision", "mismatch repair", "MutS", "TFIIH", "XPA"]
structures: ["6RO4", "1E3M"]
scales: [{"name": "Skin surface", "size": "500 µm", "sizeMeters": 0.0005}, {"name": "Skin cell", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Damaged DNA", "size": "50 nm", "sizeMeters": 5e-08}, {"name": "Repair crew", "size": "15 nm", "sizeMeters": 1.5e-08}, {"name": "The damaged letters", "size": "2 nm", "sizeMeters": 2e-09}]
---

# Fixing DNA before it matters

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. See what sunlight does to a skin cell, and how a repair crew cuts out the damage.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Skin surface | 500 µm | Layers of skin in cross-section with light coming from above. |
| Skin cell | 20 µm | One living cell with a cap of pigment over its nucleus. |
| Damaged DNA | 50 nm | A stretch of helix with one clear kink. |
| Repair crew | 15 nm | TFIIH and XPA from 6RO4 opening the helix around the damage. |
| The damaged letters | 2 nm | Two neighboring thymines fused together, then cut out and replaced. |

**The moment.** Near the end something happens: the damaged piece is lifted out and the gap is filled using the other strand as the guide. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6RO4](https://www.rcsb.org/structure/6RO4) | Structure of the core TFIIH-XPA-DNA complex | Homo sapiens | 3.5 Å | [doi:10.1038/s41467-019-10745-5](https://doi.org/10.1038/s41467-019-10745-5) |
| [1E3M](https://www.rcsb.org/structure/1E3M) | The crystal structure of E. coli MutS binding to DNA with a G:T mismatch | Escherichia coli | 2.2 Å | [doi:10.1038/35037523](https://doi.org/10.1038/35037523) |

UniProt entries for the proteins in them:

- 6RO4: [P18074](https://www.uniprot.org/uniprotkb/P18074/entry), [P19447](https://www.uniprot.org/uniprotkb/P19447/entry), [P23025](https://www.uniprot.org/uniprotkb/P23025/entry), [Q13888](https://www.uniprot.org/uniprotkb/Q13888/entry), [Q13889](https://www.uniprot.org/uniprotkb/Q13889/entry), [Q6ZYL4](https://www.uniprot.org/uniprotkb/Q6ZYL4/entry), [Q92759](https://www.uniprot.org/uniprotkb/Q92759/entry)
- 1E3M: [P23909](https://www.uniprot.org/uniprotkb/P23909/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 8, replication, repair and transcription](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-8-transcription/):

- [ ] Polymerase proofreads its own mistakes.
- [ ] Sunlight and chemicals damage bases.
- [ ] Base and nucleotide excision repair cut out damage and fill the gap.

From [lecture 23, the cell cycle](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-23-cell-cycle-and-checkpoints/):

- [ ] Checkpoints pause the cycle when DNA is damaged.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Ultraviolet light mostly joins neighboring pyrimidines on the same strand.
- Nucleotide excision removes a short stretch, about 24 to 32 letters in humans, not one base.
- 1E3M is a bacterial mismatch-repair protein. Use it only for the mismatch story and label it.
- The undamaged strand is the template for the repair.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/14-6-dna-repair

## How to build it

1. Run `npm run new-scene -- dna-damage-repair`. It copies the template to `src/scenes/dna-damage-repair/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- dna-damage-repair` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- dna-damage-repair 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- dna-damage-repair`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `dna-damage-repair` and chapter `genes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
