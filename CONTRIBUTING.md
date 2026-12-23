# Contributing

> **New drawings are on hold.** The way to add to the map is still settling, and work started today might have to be redone. It will be written down here once it holds.

What helps today, with no code:

- **Check facts.** If you know the science, start with [BIO_REVIEW.md](BIO_REVIEW.md). One answer already helps.
- **Report a problem.** Open an issue and paste the address of the page you were on.
- **Suggest an idea.** Tell us what you wish you could see. The [topics](https://openbiology.vercel.app/topics) list what we already want to draw.

## Sources

Every claim in `citations.json` needs a source and the exact place in it.

- Structures: [Protein Data Bank](https://www.rcsb.org), [UniProt](https://www.uniprot.org), [AlphaFold](https://alphafold.ebi.ac.uk) when nothing was measured. Mark predicted shapes as `modelled` and say so on screen.
- Sizes and facts: the original paper, by DOI or PubMed ID.
- For readers who want a textbook, link an OpenStax Biology 2e page next to the primary source. Use it alone only for textbook basics.

`basis` says how firm a claim is: `measured` was read from data, `modelled` was worked out from data, `illustrated` was drawn to explain.

## Licenses

The code is MIT, and so is what you contribute. Data and models in a scene folder must have one of these licenses: CC0-1.0, CC-BY-4.0, CC-BY-3.0, MIT, BSD-3-Clause, Apache-2.0, OFL-1.1 or public-domain. Protein Data Bank files are CC0.

[BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) organ shapes are CC-BY-4.0 when you download them from the Life Science Database Archive. Older copies elsewhere are share-alike and do not work here.

Share-alike, non-commercial and custom terms are out. That includes MIT OpenCourseWare and OpenStax: learn from them and link to them, but do not copy text, figures or models. Read the terms of any other source, such as Allen Cell, before you use its files.

## Changing the site or the engine

Small fixes are welcome as they are. For anything larger, open an issue first. Keep engine changes apart from scenes, and check that both shipped scenes still look right with `npm run shots`.

## For maintainers

- Merge scenes by the rubric, not by taste.
- Record a review with `npm run record-review`; [BIO_REVIEW.md](BIO_REVIEW.md) explains how to confirm who someone is.
