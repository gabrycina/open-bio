# Contributing

> **New lessons are on hold.** Open Bio is moving from separate zooms to one connected map. Please do not start a scene for now: it would have to be redone. How to add to the map will be written down here once it has settled. What is described under "Build a lesson" is the old way, kept for reference.

What helps today, with no code:

- **Check facts.** If you know the science, start with [BIO_REVIEW.md](BIO_REVIEW.md). One answer already helps.
- **Report a problem.** Open an issue and paste the address of the page you were on.

## Build a lesson

1. **Claim it.** Pick an [open lesson](https://github.com/gabrycina/open-bio/issues?q=is%3Aopen+label%3Aprompt-ready) and comment "I'm taking this". The first comment gets it. If there is no draft pull request after 14 days, it opens up again.
2. **Set up.** You need Node 24 or newer and Chrome.

   ```bash
   git clone https://github.com/gabrycina/open-bio && cd open-bio
   npm install
   npm run new-scene -- <slug>
   npm run dev
   ```

3. **Run the prompt.** Give your coding agent the whole file `prompts/intro-to-bio/open/<slug>.md`. [MODEL_GUIDE.md](prompts/intro-to-bio/MODEL_GUIDE.md) says which models are up to it. Building by hand is just as welcome.
4. **Look at it.** Run `npm run shots -- <slug>` and open every picture. This is where good scenes are made.
5. **Open a pull request.** A draft early is great. Run `npm run check` first and fill in the template.

A scene is merged when it meets the [rubric](prompts/intro-to-bio/RUBRIC.md). It goes live as a community draft. Experts check it afterwards, one fact at a time, so you never wait for a reviewer.

Want a lesson that is not on the list? Open an issue with the "New lesson" template first.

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
