---
slug: transcription-splicing
title: Reading a gene and editing the copy
chapter: genes
summary: Enter the nucleus to watch a gene copied into RNA, then cut and joined into its final message.
issue: 11
lectures: [8, 9]
keywords: ["transcription", "RNA polymerase II", "mRNA", "promoter", "splicing", "intron", "exon", "spliceosome", "cap", "poly-A tail"]
structures: ["5FLM", "1I6H", "7NVY", "5XJC"]
scales: [{"name": "Nucleus", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "Active gene", "size": "200 nm", "sizeMeters": 2e-07}, {"name": "Start of a gene", "size": "25 nm", "sizeMeters": 2.5e-08}, {"name": "RNA polymerase II", "size": "14 nm", "sizeMeters": 1.4e-08}, {"name": "Spliceosome", "size": "2.5 nm", "sizeMeters": 2.5e-09}]
---

# Reading a gene and editing the copy

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Enter the nucleus to watch a gene copied into RNA, then cut and joined into its final message.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Nucleus | 6 µm | A nucleus with open and packed regions and a few busy spots. |
| Active gene | 200 nm | One stretch of open DNA with several polymerases in a row, each trailing a longer RNA. |
| Start of a gene | 25 nm | The start machinery from 7NVY gathered at the promoter. |
| RNA polymerase II | 14 nm | 5FLM with DNA going in, DNA coming out and RNA leaving by its own exit. |
| Spliceosome | 2.5 nm | The heart of 5XJC with the RNA loop held ready to be cut. |

**The moment.** Near the end something happens: the loop is cut away, the two ends are joined, and the finished message heads for a pore. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5FLM](https://www.rcsb.org/structure/5FLM) | Structure of transcribing mammalian RNA polymerase II | Bos taurus, synthetic construct | 3.4 Å | [doi:10.1038/NATURE16482](https://doi.org/10.1038/NATURE16482) |
| [1I6H](https://www.rcsb.org/structure/1I6H) | Rna polymerase ii elongation complex | Saccharomyces cerevisiae | 3.3 Å | [doi:10.1126/science.1059495](https://doi.org/10.1126/science.1059495) |
| [7NVY](https://www.rcsb.org/structure/7NVY) | RNA polymerase II pre-initiation complex with closed promoter DNA in proximal position | Sus scrofa, Homo sapiens, Human mastadenovirus C | 7.3 Å | [doi:10.1038/s41586-021-03554-8](https://doi.org/10.1038/s41586-021-03554-8) |
| [5XJC](https://www.rcsb.org/structure/5XJC) | Cryo-EM structure of the human spliceosome just prior to exon ligation at 3.6 angstrom | Homo sapiens, Human adenovirus 2 | 3.6 Å | [doi:10.1016/j.cell.2017.04.033](https://doi.org/10.1016/j.cell.2017.04.033) |

UniProt entries for the proteins in them:

- 5FLM: [A5PJW8](https://www.uniprot.org/uniprotkb/A5PJW8/entry), [F2Z4H3](https://www.uniprot.org/uniprotkb/F2Z4H3/entry), [G3MZY8](https://www.uniprot.org/uniprotkb/G3MZY8/entry), [Q1JQ91](https://www.uniprot.org/uniprotkb/Q1JQ91/entry), [Q2T9T3](https://www.uniprot.org/uniprotkb/Q2T9T3/entry), [Q32P73](https://www.uniprot.org/uniprotkb/Q32P73/entry), [Q32P78](https://www.uniprot.org/uniprotkb/Q32P78/entry), [Q32P79](https://www.uniprot.org/uniprotkb/Q32P79/entry) and 4 more on the entry page
- 1I6H: [P04050](https://www.uniprot.org/uniprotkb/P04050/entry), [P08518](https://www.uniprot.org/uniprotkb/P08518/entry), [P16370](https://www.uniprot.org/uniprotkb/P16370/entry), [P20434](https://www.uniprot.org/uniprotkb/P20434/entry), [P20435](https://www.uniprot.org/uniprotkb/P20435/entry), [P20436](https://www.uniprot.org/uniprotkb/P20436/entry), [P22139](https://www.uniprot.org/uniprotkb/P22139/entry), [P27999](https://www.uniprot.org/uniprotkb/P27999/entry) and 2 more on the entry page
- 7NVY: [A0A287ADR4](https://www.uniprot.org/uniprotkb/A0A287ADR4/entry), [A0A4X1TRS6](https://www.uniprot.org/uniprotkb/A0A4X1TRS6/entry), [A0A4X1VEK9](https://www.uniprot.org/uniprotkb/A0A4X1VEK9/entry), [A0A4X1VKG7](https://www.uniprot.org/uniprotkb/A0A4X1VKG7/entry), [A0A8D1DPV6](https://www.uniprot.org/uniprotkb/A0A8D1DPV6/entry), [A0A8W4F9W9](https://www.uniprot.org/uniprotkb/A0A8W4F9W9/entry), [F1RKE4](https://www.uniprot.org/uniprotkb/F1RKE4/entry), [I3LCB2](https://www.uniprot.org/uniprotkb/I3LCB2/entry) and 20 more on the entry page
- 5XJC: [O15234](https://www.uniprot.org/uniprotkb/O15234/entry), [O43660](https://www.uniprot.org/uniprotkb/O43660/entry), [O60306](https://www.uniprot.org/uniprotkb/O60306/entry), [O60508](https://www.uniprot.org/uniprotkb/O60508/entry), [O75643](https://www.uniprot.org/uniprotkb/O75643/entry), [O75934](https://www.uniprot.org/uniprotkb/O75934/entry), [O95391](https://www.uniprot.org/uniprotkb/O95391/entry), [O95926](https://www.uniprot.org/uniprotkb/O95926/entry) and 28 more on the entry page

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 8, replication, repair and transcription](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-8-transcription/):

- [ ] RNA polymerase copies one DNA strand into RNA.

From [lecture 9, chromatin and rna processing](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-9-chromatin-remodeling-and-splicing/):

- [ ] Histone charge and modification control how open chromatin is.
- [ ] Transcription begins at a start site chosen by regulatory proteins.
- [ ] New RNA gets a 5' cap and a tail that protect it.
- [ ] Splicing removes introns and joins exons.
- [ ] One gene can give different proteins in different tissues.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- RNA is made 5 prime to 3 prime and is a copy of the coding strand with U in place of T.
- Splicing mostly happens while the RNA is still being made.
- Introns leave as a lariat, a loop with a tail.
- The scales must keep getting smaller, so introduce the whole spliceosome before zooming to its center.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/15-3-eukaryotic-transcription
- https://openstax.org/books/biology-2e/pages/15-4-rna-processing-in-eukaryotes

## How to build it

1. Run `npm run new-scene -- transcription-splicing`. It copies the template to `src/scenes/transcription-splicing/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- transcription-splicing` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- transcription-splicing 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- transcription-splicing`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `transcription-splicing` and chapter `genes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
