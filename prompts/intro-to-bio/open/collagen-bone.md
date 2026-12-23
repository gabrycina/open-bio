---
slug: collagen-bone
title: Why bones are strong and why they are always being rebuilt
chapter: organs
summary: From a thigh bone down to the triple helix of collagen, with the cells that tear bone down and build it back.
issue: 27
lectures: [2, 3]
keywords: ["collagen", "osteoclast", "osteoblast", "triple helix", "glycine", "brittle bone", "RANKL", "cathepsin K"]
structures: ["1CAG", "3ME2", "1ATK"]
scales: [{"name": "Thigh bone end", "size": "5 cm", "sizeMeters": 0.05}, {"name": "Spongy bone", "size": "2 mm", "sizeMeters": 0.002}, {"name": "Remodeling site", "size": "50 µm", "sizeMeters": 5e-05}, {"name": "Collagen fibril", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Triple helix", "size": "1.5 nm", "sizeMeters": 1.5e-09}, {"name": "Glycine core", "size": "5 Å", "sizeMeters": 5e-10}]
---

# Why bones are strong and why they are always being rebuilt

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. From a thigh bone down to the triple helix of collagen, with the cells that tear bone down and build it back.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Thigh bone end | 5 cm | The rounded top of a femur, cut open to show the spongy lattice inside. |
| Spongy bone | 2 mm | Struts and plates of trabecular bone with marrow between them. |
| Remodeling site | 50 µm | An osteoclast sealed onto bone in the pit it has dug, with a row of osteoblasts laying new matrix behind it. |
| Collagen fibril | 100 nm | Fibrils with their regular 67 nm banding and flat mineral crystals between them. |
| Triple helix | 1.5 nm | Three chains wound together, taken from 1CAG. |
| Glycine core | 5 Å | The crowded center where only glycine, the smallest amino acid, fits. |

**The moment.** Near the end something happens: one glycine is swapped for alanine, as in 1CAG, and the helix bulges at that spot. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1CAG](https://www.rcsb.org/structure/1CAG) | Crystal and molecular structure of a collagen-like peptide at 1.9 angstrom resolution | synthetic | 1.85 Å | [PubMed 7695699](https://pubmed.ncbi.nlm.nih.gov/7695699/) |
| [3ME2](https://www.rcsb.org/structure/3ME2) | Crystal structure of mouse RANKL-RANK complex | Mus musculus | 2.8 Å | [doi:10.4049/jimmunol.0904033](https://doi.org/10.4049/jimmunol.0904033) |
| [1ATK](https://www.rcsb.org/structure/1ATK) | Crystal structure of the cysteine protease human cathepsin k in complex with the covalent inhibitor e-64 | Homo sapiens | 2.2 Å | [doi:10.1038/nsb0297-109](https://doi.org/10.1038/nsb0297-109) |

UniProt entries for the proteins in them:

- 3ME2: [O35235](https://www.uniprot.org/uniprotkb/O35235/entry), [O35305](https://www.uniprot.org/uniprotkb/O35305/entry)
- 1ATK: [P43235](https://www.uniprot.org/uniprotkb/P43235/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 2, chemical bonds, lipids and membranes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-2-chemical-bonding-and-molecular-interactions-lipids-and-membranes/):

- [ ] Hydrophobic parts cluster away from water.

From [lecture 3, amino acids, peptides and proteins](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-3-structures-of-amino-acids-peptides-and-proteins/):

- [ ] Side chains give each of the 20 amino acids its character.
- [ ] A peptide bond is flat and forms by losing water.
- [ ] Structure builds from primary to secondary, tertiary and quaternary.
- [ ] Helices and sheets are held by backbone hydrogen bonds.
- [ ] Collagen is a triple helix that needs a glycine at every third position.
- [ ] One glycine change in collagen makes bones brittle.
- [ ] Solved structures are shared in the Protein Data Bank.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- 1CAG is a short model peptide with one glycine changed to alanine. Label it as a model.
- Osteoclasts have several nuclei; osteoblasts have one.
- Mineral sits within and between fibrils, not as a coat around the bone.
- RANKL sits on or comes from cells of the osteoblast family and switches osteoclast precursors on.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/38-2-bone

## How to build it

1. Run `npm run new-scene -- collagen-bone`. It copies the template to `src/scenes/collagen-bone/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- collagen-bone` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- collagen-bone 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- collagen-bone`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `collagen-bone` and chapter `organs`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
