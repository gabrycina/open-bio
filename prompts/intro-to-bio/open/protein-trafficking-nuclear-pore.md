---
slug: protein-trafficking-nuclear-pore
title: How a protein finds the right address
chapter: cells
summary: Watch a finished protein show its address label at the gate of the nucleus and get carried through.
issue: 5
lectures: [19]
keywords: ["nuclear pore", "nuclear localization signal", "importin", "signal sequence", "endoplasmic reticulum", "vesicle", "sorting"]
structures: ["7R5K", "7R5J", "1EE5", "1EJL"]
scales: [{"name": "Whole cell", "size": "20 µm", "sizeMeters": 2e-05}, {"name": "Nuclear surface", "size": "2 µm", "sizeMeters": 2e-06}, {"name": "Nuclear pore", "size": "120 nm", "sizeMeters": 1.2e-07}, {"name": "Carrier and cargo", "size": "10 nm", "sizeMeters": 1e-08}, {"name": "Address label", "size": "2 nm", "sizeMeters": 2e-09}]
---

# How a protein finds the right address

Build one scene for [Open Bio](https://github.com/gabrycina/open-bio), a free introduction to biology made of continuous 3D zooms. Watch a finished protein show its address label at the gate of the nucleus and get carried through.

You are working in a checkout of that repository. Read `AGENTS.md`, `prompts/intro-to-bio/RUBRIC.md` and `src/scenes/_template/` first. Then look at how `src/scenes/lung-to-kras-g12c/` is built and match its quality.

## The zoom

One unbroken camera move, about 15 seconds, through these scales. Sizes are real and must stay in this order.

| Scale | Size | What we see |
|---|---|---|
| Whole cell | 20 µm | A cell with new proteins heading for different places, each route in its own color. |
| Nuclear surface | 2 µm | The curved envelope dotted with hundreds of pores. |
| Nuclear pore | 120 nm | The eight-fold ring from 7R5K spanning both membranes, with soft filaments filling the channel. |
| Carrier and cargo | 10 nm | Importin holding a cargo protein by its label. |
| Address label | 2 nm | The short basic peptide lying along the groove of importin alpha, from 1EJL. |

**The moment.** Near the end something happens: the carrier and its cargo melt through the soft mesh while a protein without a label is turned back. Tie it to the camera's progress, so scrubbing back undoes it. Then hold a clean final frame that would work as a poster.

## Real structures

Use these entries from the Protein Data Bank. All of them exist and were checked. Download the coordinates, simplify them, and keep the result in the scene folder. Do not invent a shape where a structure is listed.

| PDB | What it is | From | Resolution | Paper |
|---|---|---|---|---|
| [7R5K](https://www.rcsb.org/structure/7R5K) | Human nuclear pore complex (constricted) | Homo sapiens | 12 Å | [doi:10.1126/science.abm9506](https://doi.org/10.1126/science.abm9506) |
| [7R5J](https://www.rcsb.org/structure/7R5J) | Human nuclear pore complex (dilated) | Homo sapiens | 50 Å | [doi:10.1126/science.abm9506](https://doi.org/10.1126/science.abm9506) |
| [1EE5](https://www.rcsb.org/structure/1EE5) | Yeast karyopherin (importin) alpha in a complex with a nucleoplasmin nls peptide | Xenopus laevis, Saccharomyces cerevisiae | 2.4 Å | [doi:10.1016/S0969-2126(00)00107-6](https://doi.org/10.1016/S0969-2126(00)00107-6) |
| [1EJL](https://www.rcsb.org/structure/1EJL) | Mouse importin alpha-sv40 large t antigen nls peptide complex | Mus musculus, Simian virus 40 | 2.8 Å | [doi:10.1006/jmbi.2000.3642](https://doi.org/10.1006/jmbi.2000.3642) |

UniProt entries for the proteins in them:

- 7R5K: [O75694](https://www.uniprot.org/uniprotkb/O75694/entry), [P35658](https://www.uniprot.org/uniprotkb/P35658/entry), [P37198](https://www.uniprot.org/uniprotkb/P37198/entry), [P49792](https://www.uniprot.org/uniprotkb/P49792/entry), [P52948](https://www.uniprot.org/uniprotkb/P52948/entry), [P55735](https://www.uniprot.org/uniprotkb/P55735/entry), [P57740](https://www.uniprot.org/uniprotkb/P57740/entry), [Q12769](https://www.uniprot.org/uniprotkb/Q12769/entry) and 16 more on the entry page
- 7R5J: [O75694](https://www.uniprot.org/uniprotkb/O75694/entry), [P35658](https://www.uniprot.org/uniprotkb/P35658/entry), [P37198](https://www.uniprot.org/uniprotkb/P37198/entry), [P49792](https://www.uniprot.org/uniprotkb/P49792/entry), [P52948](https://www.uniprot.org/uniprotkb/P52948/entry), [P55735](https://www.uniprot.org/uniprotkb/P55735/entry), [P57740](https://www.uniprot.org/uniprotkb/P57740/entry), [Q12769](https://www.uniprot.org/uniprotkb/Q12769/entry) and 16 more on the entry page
- 1EE5: [P05221](https://www.uniprot.org/uniprotkb/P05221/entry), [Q02821](https://www.uniprot.org/uniprotkb/Q02821/entry)
- 1EJL: [P03070](https://www.uniprot.org/uniprotkb/P03070/entry), [P52293](https://www.uniprot.org/uniprotkb/P52293/entry)

Everything larger than a molecule is modelled by you. Find a published measurement for each size you draw, and cite it.

## Ideas it must teach

Each one has to be visible in the picture or said in a caption, and backed by a claim in `citations.json`. The lecture links show where a university course covers the same idea. Write everything in your own words.

From [lecture 19, protein traffic](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/resources/lecture-19-cell-trafficking-and-protein-localization/):

- [ ] Short sequences in a protein act as its address label.
- [ ] Proteins with a nuclear localization sequence pass the nuclear pore.
- [ ] Secreted and membrane proteins are made at the endoplasmic reticulum.
- [ ] Vesicles carry cargo between compartments.
- [ ] Lipid tags, phosphates and ubiquitin change where a protein goes.

## Get these right

These are easy to get wrong. A reviewer will look for them.

- The label (NLS) is a short stretch rich in lysine and arginine.
- The channel is filled with disordered protein chains, so it is not an empty hole.
- Small molecules pass without a carrier.
- Proteins for export or membranes enter the endoplasmic reticulum, a different route.

## Where to check facts

Primary sources come first: the PDB entries and papers above, then PubMed for sizes and counts. For readers who want a textbook, link these OpenStax Biology 2e pages. OpenStax does not allow its book to be fed to AI models, so do not load them yourself; ask the person you work with to confirm what they say:

- https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells
- https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins

## How to build it

1. Run `npm run new-scene -- protein-trafficking-nuclear-pore`. It copies the template to `src/scenes/protein-trafficking-nuclear-pore/`. Touch nothing outside that folder: the site finds the scene by itself.
2. Write `citations.json` before you draw. List the scales above with `sizeMeters`, a caption of one plain sentence each, what the picture simplifies, and every factual claim with its source and the exact place in that source. Mark each claim `measured`, `modelled` or `illustrated`.
3. Build one stage per scale in its own file, each in its own natural unit. Use the helpers in `src/engine/`: `createZoomRuntime` for the camera, `bio` and `lit` for materials, `molecularSurface`, `ribbon` and `Tubes` for shapes, `dots` and `instanced` for crowds.
4. Keep the look of the other scenes: white background, soft light, saturated color only on what matters, two or three labels per scale.
5. Run `npm run shots -- protein-trafficking-nuclear-pore` and look at every picture. Check each scale and each hand-over. Fix what looks wrong and repeat until nothing does. Expect several rounds.
6. Run `npm run poster -- protein-trafficking-nuclear-pore 0.96` with the moment of your best frame. It saves the two still pictures the site needs.
7. Run `npm run check` and `npm run check-sources -- protein-trafficking-nuclear-pore`. Both must pass.

## Done means

- One continuous zoom with no cut, no pop and nothing blocking the camera.
- Speed changes smoothly, and equal scrolling means equal magnification.
- 60 frames per second on a recent laptop, and it builds in under 10 seconds.
- Every number and every claim on screen has a source that you opened and read. If you cannot find one, drop the claim.
- No text, figures or models copied from a textbook, lecture or website. Data and mesh files need a license from the list in `CONTRIBUTING.md`.
- `scene.ts` uses slug `protein-trafficking-nuclear-pore` and chapter `cells`.
- You did not add any review records. A scene starts as a community draft, and only a person with the right background can check its claims.
