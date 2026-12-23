---
slug: dna-replication-fork
title: Copying DNA at full speed
chapter: genes
summary: Zoom into a dividing cell to the fork where two new strands are made in two different ways.
issue: 9
lectures: [6, 7, 8]
keywords: ["DNA replication", "helicase", "DNA polymerase", "Okazaki fragment", "leading strand", "lagging strand", "primase", "ligase", "telomerase"]
structures: ["6XTX", "6HV9", "5FKV", "1X9N", "7BG9"]
scales: [{"name": "Nucleus copying its DNA", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "Replication bubble", "size": "300 nm", "sizeMeters": 3e-07}, {"name": "Fork machinery", "size": "25 nm", "sizeMeters": 2.5e-08}, {"name": "Two strands, two ways", "size": "12 nm", "sizeMeters": 1.2e-08}, {"name": "Adding one letter", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# Copying DNA at full speed

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Zoom into a dividing cell to the fork where two new strands are made in two different ways.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Nucleus copying its DNA | 6 µm | A nucleus with hundreds of small bright spots where copying happens. |
| Replication bubble | 300 nm | DNA opened in the middle with a fork moving each way. |
| Fork machinery | 25 nm | The ring-shaped helicase from 6XTX splitting the strands, with polymerases behind. |
| Two strands, two ways | 12 nm | One strand made without a break, the other in short pieces that are joined later. |
| Adding one letter | 1.5 nm | The right nucleotide clicks into place opposite its partner. |

**The moment.** Near the end something happens: a wrong letter goes in, the polymerase pauses, removes it and carries on. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [6XTX](https://www.rcsb.org/structure/6XTX) | CryoEM structure of human CMG bound to ATPgammaS and DNA | Homo sapiens, synthetic construct | 3.29 Å | [doi:10.1093/nar/gkaa429](https://doi.org/10.1093/nar/gkaa429) |
| [6HV9](https://www.rcsb.org/structure/6HV9) | S. cerevisiae CMG-Pol epsilon-DNA | Saccharomyces cerevisiae | 4.98 Å | [doi:10.1038/s41467-018-07417-1](https://doi.org/10.1038/s41467-018-07417-1) |
| [5FKV](https://www.rcsb.org/structure/5FKV) | cryo-EM structure of the E. coli replicative DNA polymerase complex bound to DNA (DNA polymerase III alpha, beta, epsilon, tau complex) | synthetic construct, Escherichia coli K-12 | 8.04 Å | [doi:10.7554/eLife.11134](https://doi.org/10.7554/eLife.11134) |
| [1X9N](https://www.rcsb.org/structure/1X9N) | Crystal Structure of Human DNA Ligase I bound to 5'-adenylated, nicked DNA | Homo sapiens | 3 Å | [doi:10.1038/nature03082](https://doi.org/10.1038/nature03082) |
| [7BG9](https://www.rcsb.org/structure/7BG9) | The catalytic core lobe of human telomerase in complex with a telomeric DNA substrate | Homo sapiens, synthetic construct | 3.8 Å | [doi:10.1038/s41586-021-03415-4](https://doi.org/10.1038/s41586-021-03415-4) |

UniProt entries for the proteins in them:

- 6XTX: [O75419](https://www.uniprot.org/uniprotkb/O75419/entry), [P25205](https://www.uniprot.org/uniprotkb/P25205/entry), [P33991](https://www.uniprot.org/uniprotkb/P33991/entry), [P33992](https://www.uniprot.org/uniprotkb/P33992/entry), [P33993](https://www.uniprot.org/uniprotkb/P33993/entry), [P49736](https://www.uniprot.org/uniprotkb/P49736/entry), [Q14566](https://www.uniprot.org/uniprotkb/Q14566/entry), [Q14691](https://www.uniprot.org/uniprotkb/Q14691/entry) and 3 more on the entry page
- 6HV9: [P21951](https://www.uniprot.org/uniprotkb/P21951/entry), [P24279](https://www.uniprot.org/uniprotkb/P24279/entry), [P24482](https://www.uniprot.org/uniprotkb/P24482/entry), [P29469](https://www.uniprot.org/uniprotkb/P29469/entry), [P29496](https://www.uniprot.org/uniprotkb/P29496/entry), [P30665](https://www.uniprot.org/uniprotkb/P30665/entry), [P38132](https://www.uniprot.org/uniprotkb/P38132/entry), [P40359](https://www.uniprot.org/uniprotkb/P40359/entry) and 5 more on the entry page
- 5FKV: [P03007](https://www.uniprot.org/uniprotkb/P03007/entry), [P06710](https://www.uniprot.org/uniprotkb/P06710/entry), [P0A988](https://www.uniprot.org/uniprotkb/P0A988/entry), [P10443](https://www.uniprot.org/uniprotkb/P10443/entry)
- 1X9N: [P18858](https://www.uniprot.org/uniprotkb/P18858/entry)
- 7BG9: [B4DR52](https://www.uniprot.org/uniprotkb/B4DR52/entry), [O14746](https://www.uniprot.org/uniprotkb/O14746/entry), [P0C0S8](https://www.uniprot.org/uniprotkb/P0C0S8/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 6, nucleic acids](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-6-nucleic-acids/):

- [ ] Strands run antiparallel, 5' to 3'.

From [lecture 7, replication](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-7-replication/):

- [ ] Heavy nitrogen labelling showed each new helix keeps one old strand.
- [ ] Helicase opens the helix and topoisomerase relieves the twist.
- [ ] Primase lays a primer; polymerase extends only 5' to 3'.
- [ ] One strand is copied continuously, the other in fragments.

From [lecture 8, replication, repair and transcription](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-8-transcription/):

- [ ] Ligase seals gaps between fragments.
- [ ] Telomerase extends chromosome ends.
- [ ] Polymerase proofreads its own mistakes.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Every new strand grows only in the 5 prime to 3 prime direction.
- Human CMG (6XTX) moves along the leading-strand template. 5FKV is a bacterial polymerase. Do not mix species without saying so.
- Each piece on the lagging strand starts with a short RNA primer.
- The two new helices each keep one old strand.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/14-4-dna-replication-in-prokaryotes
- https://openstax.org/books/biology-2e/pages/14-5-dna-replication-in-eukaryotes

## How to build it

1. Run `npm run new-scene -- dna-replication-fork`. It copies the template to `src/scenes/dna-replication-fork/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- dna-replication-fork` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- dna-replication-fork 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- dna-replication-fork`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `dna-replication-fork` and chapter `genes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
