---
slug: crispr-gene-editing
title: Scissors that read
chapter: tools
summary: See how a borrowed bacterial defense finds one address in three billion letters and cuts.
issue: 41
lectures: [1, 16]
keywords: ["CRISPR", "Cas9", "guide RNA", "PAM", "gene editing", "restriction enzyme", "plasmid", "homology-directed repair"]
structures: ["5F9R", "4OO8", "1ERI"]
scales: [{"name": "Cell in a dish", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Nucleus", "size": "6 µm", "sizeMeters": 6e-06}, {"name": "Cas9 on DNA", "size": "15 nm", "sizeMeters": 1.5e-08}, {"name": "Guide meets target", "size": "5 nm", "sizeMeters": 5e-09}, {"name": "The cut", "size": "2 nm", "sizeMeters": 2e-09}]
---

# Scissors that read

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. See how a borrowed bacterial defense finds one address in three billion letters and cuts.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Cell in a dish | 20 µm | A cell with editing particles entering. |
| Nucleus | 6 µm | Cas9 molecules scanning tangled DNA. |
| Cas9 on DNA | 15 nm | The complex from 5F9R with the helix opened. |
| Guide meets target | 5 nm | Twenty RNA letters paired with one DNA strand. |
| The cut | 2 nm | Both strands cut three letters before the PAM. |

**The moment.** Near the end something happens: Cas9 stops at a PAM, the DNA unzips, the guide matches and both strands part. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5F9R](https://www.rcsb.org/structure/5F9R) | Crystal structure of catalytically-active Streptococcus pyogenes CRISPR-Cas9 in complex with single-guided RNA and double-stranded DNA primed for target DNA cleavage | Lambdapapillomavirus 1, Streptococcus pyogenes MGAS8232, Streptococcus pyogenes serotype M1 | 3.4 Å | [doi:10.1126/science.aad8282](https://doi.org/10.1126/science.aad8282) |
| [4OO8](https://www.rcsb.org/structure/4OO8) | Crystal structure of Streptococcus pyogenes Cas9 in complex with guide RNA and target DNA | Streptococcus pyogenes serotype M1 | 2.5 Å | [doi:10.1016/j.cell.2014.02.001](https://doi.org/10.1016/j.cell.2014.02.001) |
| [1ERI](https://www.rcsb.org/structure/1ERI) | X-ray structure of the dna-eco ri endonuclease-dna recognition complex: the recognition network and the integration of recognition and cleavage | Escherichia coli | 2.5 Å | [PubMed 2399465](https://pubmed.ncbi.nlm.nih.gov/2399465/) |

UniProt entries for the proteins in them:

- 5F9R: [Q99ZW2](https://www.uniprot.org/uniprotkb/Q99ZW2/entry)
- 4OO8: [Q99ZW2](https://www.uniprot.org/uniprotkb/Q99ZW2/entry)
- 1ERI: [P00642](https://www.uniprot.org/uniprotkb/P00642/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 1, welcome and course overview](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-1-welcome-introduction-and-course-organization/):

- [ ] Genomes can be read, compared and engineered.

From [lecture 16, cloning and gene editing](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-16-recombinant-dna-and-cloning/):

- [ ] Restriction enzymes cut at exact sequences and leave sticky ends.
- [ ] Plasmids carry foreign DNA into bacteria; antibiotic resistance selects them.
- [ ] A library of clones finds a gene by rescuing a mutant.
- [ ] Cas9 finds its target by pairing a guide RNA with DNA, then cuts both strands.
- [ ] Cells mend the cut, and a donor template can rewrite the sequence.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Cas9 checks for the PAM (NGG) before it opens the DNA.
- The PAM is in the target DNA, not in the guide.
- The cell makes the edit when it repairs the cut. Cas9 only cuts.
- 1ERI is EcoRI, an older kind of DNA scissors. Use it only for comparison.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/17-1-biotechnology

## How to build it

1. Run `npm run new-scene -- crispr-gene-editing`. It copies the template to `src/scenes/crispr-gene-editing/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- crispr-gene-editing` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- crispr-gene-editing 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- crispr-gene-editing`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `crispr-gene-editing` and chapter `tools`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
