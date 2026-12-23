---
slug: virus-entry-endocytosis
title: How a virus talks its way in
chapter: microbes
summary: Ride with an influenza virus as a cell swallows it, and see the spring that sets it free.
issue: 35
lectures: [2, 11, 33]
keywords: ["influenza", "hemagglutinin", "endocytosis", "clathrin", "receptor", "sialic acid", "SARS-CoV-2", "spike", "ACE2", "LDL"]
structures: ["1RU7", "1HGF", "1XI4", "1N7D", "6M0J", "7DF4", "6VSB"]
scales: [{"name": "Airway lining", "size": "100 µm", "sizeMeters": 0.0001}, {"name": "Cell surface", "size": "5 µm", "sizeMeters": 5e-06}, {"name": "Virus in a pit", "size": "150 nm", "sizeMeters": 1.5e-07}, {"name": "Clathrin coat", "size": "80 nm", "sizeMeters": 8e-08}, {"name": "Hemagglutinin", "size": "13.5 nm", "sizeMeters": 1.35e-08}, {"name": "Sugar grip", "size": "1.5 nm", "sizeMeters": 1.5e-09}]
---

# How a virus talks its way in

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Ride with an influenza virus as a cell swallows it, and see the spring that sets it free.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Airway lining | 100 µm | Cells with waving hairs under a layer of mucus. |
| Cell surface | 5 µm | Tiny folds with a few viruses landing. |
| Virus in a pit | 150 nm | A 100 nm virus in a coated pit. |
| Clathrin coat | 80 nm | The cage of three-legged clathrin, from 1XI4. |
| Hemagglutinin | 13.5 nm | The spike from 1RU7 with its head on a sugar. |
| Sugar grip | 1.5 nm | Sialic acid in its pocket, from 1HGF. |

**The moment.** Near the end something happens: the pocket closes, the inside turns acidic, the spike springs open and the two membranes join. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [1RU7](https://www.rcsb.org/structure/1RU7) | 1934 Human H1 Hemagglutinin | Influenza A virus (A/Puerto Rico/8/1934(H1N1)) | 2.3 Å | [doi:10.1126/science.1093155](https://doi.org/10.1126/science.1093155) |
| [1HGF](https://www.rcsb.org/structure/1HGF) | Binding of influenza virus hemagglutinin to analogs of its cell-surface receptor, sialic acid: analysis by proton nuclear magnetic resonance spectroscopy and x-ray crystallography | Influenza A virus (A/X-31(H3N2)) | 3 Å | [doi:10.1021/bi00155a013](https://doi.org/10.1021/bi00155a013) |
| [1XI4](https://www.rcsb.org/structure/1XI4) | Clathrin D6 Coat | Bos taurus | 7.9 Å | [doi:10.1038/nature03079](https://doi.org/10.1038/nature03079) |
| [1N7D](https://www.rcsb.org/structure/1N7D) | Extracellular domain of the LDL receptor | Homo sapiens | 3.7 Å | [doi:10.1126/science.1078124](https://doi.org/10.1126/science.1078124) |
| [6M0J](https://www.rcsb.org/structure/6M0J) | Crystal structure of SARS-CoV-2 spike receptor-binding domain bound with ACE2 | Severe acute respiratory syndrome coronavirus 2, Homo sapiens | 2.45 Å | [doi:10.1038/s41586-020-2180-5](https://doi.org/10.1038/s41586-020-2180-5) |
| [7DF4](https://www.rcsb.org/structure/7DF4) | SARS-CoV-2 S-ACE2 complex | Severe acute respiratory syndrome coronavirus 2, Homo sapiens | 3.8 Å | [doi:10.1126/sciadv.abe5575](https://doi.org/10.1126/sciadv.abe5575) |
| [6VSB](https://www.rcsb.org/structure/6VSB) | Prefusion 2019-nCoV spike glycoprotein with a single receptor-binding domain up | Severe acute respiratory syndrome coronavirus 2 | 3.46 Å | [doi:10.1126/science.abb2507](https://doi.org/10.1126/science.abb2507) |

UniProt entries for the proteins in them:

- 1RU7: [P03452](https://www.uniprot.org/uniprotkb/P03452/entry)
- 1HGF: [P03438](https://www.uniprot.org/uniprotkb/P03438/entry)
- 1XI4: [P04973](https://www.uniprot.org/uniprotkb/P04973/entry), [P49951](https://www.uniprot.org/uniprotkb/P49951/entry)
- 1N7D: [P01130](https://www.uniprot.org/uniprotkb/P01130/entry)
- 6M0J: [P0DTC2](https://www.uniprot.org/uniprotkb/P0DTC2/entry), [Q9BYF1](https://www.uniprot.org/uniprotkb/Q9BYF1/entry)
- 7DF4: [P0DTC2](https://www.uniprot.org/uniprotkb/P0DTC2/entry), [Q9BYF1](https://www.uniprot.org/uniprotkb/Q9BYF1/entry)
- 6VSB: [P0DTC2](https://www.uniprot.org/uniprotkb/P0DTC2/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 2, chemical bonds, lipids and membranes](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-2-chemical-bonding-and-molecular-interactions-lipids-and-membranes/):

- [ ] Cholesterol and lipoproteins carry fats through blood.

From [lecture 11, cells and their parts](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-11-cells-the-simplest-functional-units/):

- [ ] Endocytosis brings outside material into the cell.

From [lecture 33, viruses and efflux pumps](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-33-anti-virals/):

- [ ] Viruses pack a genome in a symmetric protein shell.
- [ ] Some viruses steal a membrane envelope from the host.
- [ ] Influenza swaps genome segments, which can start pandemics.
- [ ] Viruses use the host's machinery to copy themselves.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- Influenza grips sialic acid, a sugar. SARS-CoV-2 grips ACE2, a protein. Keep them apart.
- Flu fuses inside the cell after being swallowed, not at the surface.
- Influenza carries eight separate RNA pieces.
- A clathrin coat comes off soon after the vesicle forms.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/21-2-virus-infections-and-hosts
- https://openstax.org/books/biology-2e/pages/5-4-bulk-transport

## How to build it

1. Run `npm run new-scene -- virus-entry-endocytosis`. It copies the template to `src/scenes/virus-entry-endocytosis/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- virus-entry-endocytosis` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- virus-entry-endocytosis 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- virus-entry-endocytosis`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `virus-entry-endocytosis` and chapter `microbes`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
