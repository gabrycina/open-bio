---
slug: hiv-drug-targets
title: Four ways to stop HIV
chapter: microbes
summary: Follow the virus into a T cell and meet the drugs that block each step.
issue: 37
lectures: [4, 18, 34]
keywords: ["HIV", "gp120", "CD4", "reverse transcriptase", "integrase", "protease", "AZT", "antiretroviral", "combination therapy"]
structures: ["5VN3", "1GC1", "1RTD", "5U1C", "1HSG"]
scales: [{"name": "Lymph tissue", "size": "100 µm", "sizeMeters": 0.0001}, {"name": "Virus meets T cell", "size": "120 nm", "sizeMeters": 1.2e-07}, {"name": "Spike and CD4", "size": "15 nm", "sizeMeters": 1.5e-08}, {"name": "Reverse transcriptase", "size": "10 nm", "sizeMeters": 1e-08}, {"name": "Protease with a drug", "size": "5 nm", "sizeMeters": 5e-09}, {"name": "Active site", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# Four ways to stop HIV

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Follow the virus into a T cell and meet the drugs that block each step.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Lymph tissue | 100 µm | T cells with a few infected ones budding viruses. |
| Virus meets T cell | 120 nm | One virus with a few spikes touching the cell surface. |
| Spike and CD4 | 15 nm | The envelope trimer with CD4 bound, from 5VN3. |
| Reverse transcriptase | 10 nm | The enzyme from 1RTD copying RNA into DNA. |
| Protease with a drug | 5 nm | The scissors from 1HSG held shut by indinavir. |
| Active site | 1.5 nm | Two aspartates and the drug that fills the gap. |

**The moment.** Near the end something happens: one enzyme after another is stopped, each by its own drug, and no new virus gets out. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [5VN3](https://www.rcsb.org/structure/5VN3) | Cryo-EM model of B41 SOSIP.664 in complex with soluble CD4 (D1-D2) and fragment antigen binding variable domain of 17b | Homo sapiens, Human immunodeficiency virus 1 | 3.7 Å | [doi:10.1038/nature23010](https://doi.org/10.1038/nature23010) |
| [1GC1](https://www.rcsb.org/structure/1GC1) | Hiv-1 gp120 core complexed with cd4 and a neutralizing human antibody | Human immunodeficiency virus 1, Homo sapiens | 2.5 Å | [doi:10.1038/31405](https://doi.org/10.1038/31405) |
| [1RTD](https://www.rcsb.org/structure/1RTD) | Structure of a catalytic complex of hiv-1 reverse transcriptase: implications for nucleoside analog drug resistance | Human immunodeficiency virus 1 | 3.2 Å | [doi:10.1126/science.282.5394.1669](https://doi.org/10.1126/science.282.5394.1669) |
| [5U1C](https://www.rcsb.org/structure/5U1C) | Structure of tetrameric HIV-1 Strand Transfer Complex Intasome | Human immunodeficiency virus 1, Homo sapiens, Saccharolobus solfataricus | 3.9 Å | [doi:10.1126/science.aah5163](https://doi.org/10.1126/science.aah5163) |
| [1HSG](https://www.rcsb.org/structure/1HSG) | Crystal structure at 1.9 angstroms resolution of human immunodeficiency virus (hiv) ii protease complexed with l-735,524, an orally bioavailable inhibitor of the hiv proteases | Human immunodeficiency virus 1 | 2 Å | [PubMed 7929352](https://pubmed.ncbi.nlm.nih.gov/7929352/) |

UniProt entries for the proteins in them:

- 5VN3: [B3UES2](https://www.uniprot.org/uniprotkb/B3UES2/entry), [B3UEZ6](https://www.uniprot.org/uniprotkb/B3UEZ6/entry), [P01730](https://www.uniprot.org/uniprotkb/P01730/entry)
- 1GC1: [P01730](https://www.uniprot.org/uniprotkb/P01730/entry), [P04578](https://www.uniprot.org/uniprotkb/P04578/entry)
- 1RTD: [P03366](https://www.uniprot.org/uniprotkb/P03366/entry), [P04585](https://www.uniprot.org/uniprotkb/P04585/entry)
- 5U1C: [P39476](https://www.uniprot.org/uniprotkb/P39476/entry)
- 1HSG: [P03367](https://www.uniprot.org/uniprotkb/P03367/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 4, enzymes and hemoglobin](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-4-enzymes-and-metabolism/):

- [ ] A substrate fits an active site and is held by weak forces.

From [lecture 18, finding human genes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-18-snps-and-human-genetics/):

- [ ] Reverse transcriptase makes cDNA, a copy of the genes a tissue uses.

From [lecture 34, HIV and its drugs](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-34-bacteria-and-antibiotic-resistance/):

- [ ] HIV uses gp120 to bind CD4 and a coreceptor.
- [ ] Reverse transcriptase copies viral RNA to DNA; chain-ending drugs stop it.
- [ ] Integrase puts the viral copy into the genome.
- [ ] Protease cuts the polyprotein, and inhibitors fill its active site.
- [ ] Combining drugs slows resistance.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The title of 1HSG reads HIV II, but the organism field says HIV-1. The protein is HIV-1 protease.
- 5U1C shows the integrase machine on DNA without a drug.
- HIV has only about 14 spikes, so do not cover it.
- A single drug fails because the virus changes quickly. Three together work.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/21-2-virus-infections-and-hosts
- https://openstax.org/books/biology-2e/pages/42-4-disruptions-in-the-immune-system

## How to build it

1. Run `npm run new-scene -- hiv-drug-targets`. It copies the template to `src/scenes/hiv-drug-targets/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- hiv-drug-targets` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- hiv-drug-targets 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- hiv-drug-targets`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `hiv-drug-targets` and chapter `microbes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
