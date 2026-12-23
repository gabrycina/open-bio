---
slug: ribosome-translation
title: Turning a message into a protein
chapter: genes
summary: Slide down a strand of RNA into the ribosome, where three letters become one amino acid.
issue: 12
lectures: [3, 6, 10]
keywords: ["ribosome", "translation", "tRNA", "codon", "anticodon", "mRNA", "peptide bond", "start codon", "genetic code"]
structures: ["4UG0", "6Y0G", "5LZS"]
scales: [{"name": "Cell", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "String of ribosomes", "size": "200 nm", "sizeMeters": 2e-07}, {"name": "One ribosome", "size": "30 nm", "sizeMeters": 3e-08}, {"name": "Three seats for tRNA", "size": "10 nm", "sizeMeters": 1e-08}, {"name": "Codon meets anticodon", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# Turning a message into a protein

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Slide down a strand of RNA into the ribosome, where three letters become one amino acid.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Cell | 20 µm | A cell with rough endoplasmic reticulum dotted with ribosomes. |
| String of ribosomes | 200 nm | Several ribosomes on one message, with longer and longer protein chains. |
| One ribosome | 30 nm | The human ribosome from 6Y0G with its large and small halves in two tones. |
| Three seats for tRNA | 10 nm | A cutaway with tRNAs in the A, P and E sites. |
| Codon meets anticodon | 1.5 nm | Three RNA letters paired with the three of the tRNA. |

**The moment.** Near the end something happens: the right tRNA lands, the chain moves over to it, and everything shifts by exactly three letters. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [4UG0](https://www.rcsb.org/structure/4UG0) | Structure of the human 80s ribosome | Homo sapiens | 3.6 Å | [doi:10.1038/nature14427](https://doi.org/10.1038/nature14427) |
| [6Y0G](https://www.rcsb.org/structure/6Y0G) | Structure of human ribosome in classical-PRE state | Homo sapiens | 3.2 Å | [doi:10.1016/j.celrep.2020.03.037](https://doi.org/10.1016/j.celrep.2020.03.037) |
| [5LZS](https://www.rcsb.org/structure/5LZS) | Structure of the mammalian ribosomal elongation complex with aminoacyl-tRNA, eEF1A, and didemnin B | Oryctolagus cuniculus | 3.31 Å | [doi:10.1016/j.cell.2016.10.046](https://doi.org/10.1016/j.cell.2016.10.046) |

UniProt entries for the proteins in them:

- 4UG0: [P08708](https://www.uniprot.org/uniprotkb/P08708/entry), [P08865](https://www.uniprot.org/uniprotkb/P08865/entry), [P15880](https://www.uniprot.org/uniprotkb/P15880/entry), [P18077](https://www.uniprot.org/uniprotkb/P18077/entry), [P18124](https://www.uniprot.org/uniprotkb/P18124/entry), [P18621](https://www.uniprot.org/uniprotkb/P18621/entry), [P23396](https://www.uniprot.org/uniprotkb/P23396/entry), [P26373](https://www.uniprot.org/uniprotkb/P26373/entry) and 67 more on the entry page
- 6Y0G: [P08708](https://www.uniprot.org/uniprotkb/P08708/entry), [P08865](https://www.uniprot.org/uniprotkb/P08865/entry), [P15880](https://www.uniprot.org/uniprotkb/P15880/entry), [P18077](https://www.uniprot.org/uniprotkb/P18077/entry), [P18124](https://www.uniprot.org/uniprotkb/P18124/entry), [P18621](https://www.uniprot.org/uniprotkb/P18621/entry), [P23396](https://www.uniprot.org/uniprotkb/P23396/entry), [P25398](https://www.uniprot.org/uniprotkb/P25398/entry) and 67 more on the entry page
- 5LZS: [B7NZQ2](https://www.uniprot.org/uniprotkb/B7NZQ2/entry), [B7NZS8](https://www.uniprot.org/uniprotkb/B7NZS8/entry), [G1SCJ6](https://www.uniprot.org/uniprotkb/G1SCJ6/entry), [G1SE28](https://www.uniprot.org/uniprotkb/G1SE28/entry), [G1SE76](https://www.uniprot.org/uniprotkb/G1SE76/entry), [G1SF08](https://www.uniprot.org/uniprotkb/G1SF08/entry), [G1SFR8](https://www.uniprot.org/uniprotkb/G1SFR8/entry), [G1SGR6](https://www.uniprot.org/uniprotkb/G1SGR6/entry) and 53 more on the entry page

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 3, amino acids, peptides and proteins](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-3-structures-of-amino-acids-peptides-and-proteins/):

- [ ] Side chains give each of the 20 amino acids its character.
- [ ] A peptide bond is flat and forms by losing water.

From [lecture 6, nucleic acids](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-6-nucleic-acids/):

- [ ] RNA uses ribose and uracil and can fold on itself.

From [lecture 10, translation](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-10-translation/):

- [ ] Three-base codons spell amino acids, and the code is redundant.
- [ ] Transfer RNAs match an anticodon to an amino acid.
- [ ] Synthetases load the right amino acid and check their work.
- [ ] Translation starts at AUG and ends at a stop codon.
- [ ] The ribosome is two subunits built mostly of RNA.
- [ ] Missense and nonsense mutations change or cut short a protein.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The ribosome moves along the message from 5 prime to 3 prime.
- The place where the bond forms is made of RNA, not protein.
- The growing chain leaves through a tunnel in the large half.
- A tRNA is L-shaped in three dimensions; the cloverleaf is only a drawing.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/15-5-ribosomes-and-protein-synthesis
- https://openstax.org/books/biology-2e/pages/15-1-the-genetic-code

## How to build it

1. Run `npm run new-scene -- ribosome-translation`. It copies the template to `src/scenes/ribosome-translation/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- ribosome-translation` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- ribosome-translation 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- ribosome-translation`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `ribosome-translation` and chapter `genes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
