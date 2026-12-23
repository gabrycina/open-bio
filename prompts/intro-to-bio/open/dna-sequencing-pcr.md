---
slug: dna-sequencing-pcr
title: How we read and copy DNA
chapter: tools
summary: Follow one hair root to a tube, copy its DNA a billion times and read it letter by letter.
issue: 40
lectures: [1, 17]
keywords: ["PCR", "Sanger sequencing", "Taq polymerase", "primer", "dideoxynucleotide", "gel", "microsatellite", "DNA fingerprint"]
structures: ["3KTQ"]
scales: [{"name": "Tube of DNA", "size": "1 cm", "sizeMeters": 0.01}, {"name": "Tangle of DNA", "size": "10 µm", "sizeMeters": 1e-05}, {"name": "Copying in cycles", "size": "100 nm", "sizeMeters": 1e-07}, {"name": "Taq polymerase", "size": "8 nm", "sizeMeters": 8e-09}, {"name": "Last letter", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# How we read and copy DNA

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow one hair root to a tube, copy its DNA a billion times and read it letter by letter.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Tube of DNA | 1 cm | A small tube in a heating block. |
| Tangle of DNA | 10 µm | Long loose strands in solution. |
| Copying in cycles | 100 nm | Strands part, primers land and new copies grow. |
| Taq polymerase | 8 nm | The heat-proof enzyme from 3KTQ closed on DNA. |
| Last letter | 1.5 nm | A dideoxynucleotide with no place to attach the next letter. |

**The moment.** Near the end something happens: a missing oxygen stops the chain, and fragments sorted by length spell out the sequence. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [3KTQ](https://www.rcsb.org/structure/3KTQ) | Crystal structure of an active ternary complex of the large fragment of dna polymerase i from thermus aquaticus | Thermus aquaticus | 2.3 Å | [doi:10.1093/emboj/17.24.7514](https://doi.org/10.1093/emboj/17.24.7514) |

UniProt entries for the proteins in them:

- 3KTQ: [P19821](https://www.uniprot.org/uniprotkb/P19821/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 1, welcome and course overview](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-1-welcome-introduction-and-course-organization/):

- [ ] Genomes can be read, compared and engineered.

From [lecture 17, PCR, sequencing and markers](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-17-genomes-and-dna-sequencing/):

- [ ] PCR copies a chosen stretch with two primers and repeated heating.
- [ ] Dideoxynucleotides stop synthesis, so fragment lengths spell the sequence.
- [ ] Gels sort DNA fragments by length.
- [ ] Repeats and single-base differences act as markers along the genome.
- [ ] Linkage to markers locates disease genes.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Each cycle at best doubles the target, so 30 cycles give about a billion copies.
- 3KTQ is the large fragment of Taq with a dideoxy nucleotide bound, which suits the story.
- Primers mark both ends of the target, on opposite strands.
- Short fragments run further in a gel.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/17-1-biotechnology
- https://openstax.org/books/biology-2e/pages/17-3-whole-genome-sequencing

## How to build it

1. Run `npm run new-scene -- dna-sequencing-pcr`. It copies the template to `src/scenes/dna-sequencing-pcr/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- dna-sequencing-pcr` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- dna-sequencing-pcr 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- dna-sequencing-pcr`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `dna-sequencing-pcr` and chapter `tools`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
