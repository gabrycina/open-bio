<div align="center">

# Open Bio

**Biology, from organs down to atoms.**

An open introduction to biology in 3D. Every lesson is one unbroken zoom: you start at something you can see, and fall until you reach the molecule that explains it.

[**Open the site**](https://openbiology.vercel.app) &nbsp;&nbsp; [Build a lesson](CONTRIBUTING.md) &nbsp;&nbsp; [Check the biology](BIO_REVIEW.md)

[![Star Open Bio on GitHub](https://img.shields.io/github/stars/gabrycina/open-bio?style=social)](https://github.com/gabrycina/open-bio)
[![CI](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrycina/open-bio/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-3a2f8f)](LICENSE)

</div>

[![Zoom from a human lung to a cancer drug in its protein](docs/lung-to-kras-g12c.webp)](https://openbiology.vercel.app/scene/lung-to-kras-g12c)

*From a lung tumor to the drug that stops it: 10 cm to 5 Å. The protein is the real structure, [6OIM](https://www.rcsb.org/structure/6OIM).*

[![Zoom from a lymph node to a T cell receptor](docs/lymph-node-tcr.webp)](https://openbiology.vercel.app/scene/lymph-node-tcr)

*How a T cell recognizes a threat: 1 cm to 10 nm, ending on [7PHR](https://www.rcsb.org/structure/7PHR).*

## What makes it different

- **One camera move.** Scroll, drag or press play. The ruler always shows the true size.
- **Real molecules.** Proteins come from the Protein Data Bank, not from an artist's guess.
- **A source for every claim.** Press Sources in any lesson to see the paper and the exact place in it.
- **Checked in the open.** Lessons start as community drafts. Experts check them one fact at a time, and their names appear next to what they checked. No lesson has been checked yet: [be the first](BIO_REVIEW.md).

## Build a lesson

Two lessons are done and 42 are waiting. Each one has a finished prompt with the story, the measured structures, the ideas it must teach and the facts that are easy to get wrong. One lesson is one folder, one pull request and one contributor.

1. Pick a lesson below and comment "I'm taking this" on its issue.
2. Give the prompt to a strong coding agent, or build it by hand. We recommend Claude Opus 5.6, GPT-6.3 Astra or an equivalent: [why it matters](prompts/intro-to-bio/MODEL_GUIDE.md).
3. Look hard at the pictures, fix what is wrong, and open a pull request that meets the [rubric](prompts/intro-to-bio/RUBRIC.md).

<!-- open -->
| Chapter | Lesson | Zoom | Claim |
|---|---|---|---|
| Molecules of life | [The wall every cell lives behind](prompts/intro-to-bio/open/cell-membrane-ion-channels.md) | Drop of blood to selectivity filter | [#1](https://github.com/gabrycina/open-bio/issues/1) |
|  | [Two meters of DNA in one tiny nucleus](prompts/intro-to-bio/open/dna-double-helix-chromatin.md) | Cell nucleus to base pair | [#2](https://github.com/gabrycina/open-bio/issues/2) |
|  | [One letter of DNA that bends a blood cell](prompts/intro-to-bio/open/hemoglobin-sickle-cell.md) | Small blood vessel to sticky patch | [#3](https://github.com/gabrycina/open-bio/issues/3) |
| Inside the cell | [A tour of an animal cell](prompts/intro-to-bio/open/animal-cell-organelles.md) | Tissue to crowded cytoplasm | [#4](https://github.com/gabrycina/open-bio/issues/4) |
|  | [How a protein finds the right address](prompts/intro-to-bio/open/protein-trafficking-nuclear-pore.md) | Whole cell to address label | [#5](https://github.com/gabrycina/open-bio/issues/5) |
| Energy | [How the liver handles food and drugs](prompts/intro-to-bio/open/liver-enzymes-metabolism.md) | Liver lobule to active site | [#6](https://github.com/gabrycina/open-bio/issues/6) |
|  | [The spinning motor that powers you](prompts/intro-to-bio/open/mitochondria-atp-synthase.md) | Muscle fiber to where atp is made | [#7](https://github.com/gabrycina/open-bio/issues/7) |
|  | [How a leaf catches light](prompts/intro-to-bio/open/photosynthesis-chloroplast.md) | Leaf cross-section to water-splitting cluster | [#8](https://github.com/gabrycina/open-bio/issues/8) |
| From gene to protein | [Copying DNA at full speed](prompts/intro-to-bio/open/dna-replication-fork.md) | Nucleus copying its DNA to adding one letter | [#9](https://github.com/gabrycina/open-bio/issues/9) |
|  | [Fixing DNA before it matters](prompts/intro-to-bio/open/dna-damage-repair.md) | Skin surface to the damaged letters | [#10](https://github.com/gabrycina/open-bio/issues/10) |
|  | [Reading a gene and editing the copy](prompts/intro-to-bio/open/transcription-splicing.md) | Nucleus to spliceosome | [#11](https://github.com/gabrycina/open-bio/issues/11) |
|  | [Turning a message into a protein](prompts/intro-to-bio/open/ribosome-translation.md) | Cell to codon meets anticodon | [#12](https://github.com/gabrycina/open-bio/issues/12) |
|  | [The shredder that keeps a cell clean](prompts/intro-to-bio/open/proteasome-quality-control.md) | Cell to cutting chamber | [#13](https://github.com/gabrycina/open-bio/issues/13) |
| Division and heredity | [The clock that tells a cell to divide](prompts/intro-to-bio/open/cell-cycle-cyclin-cdk.md) | Growing cells to active site | [#14](https://github.com/gabrycina/open-bio/issues/14) |
|  | [How one cell pulls itself in two](prompts/intro-to-bio/open/mitosis-spindle.md) | Dividing cell to microtubule tip | [#15](https://github.com/gabrycina/open-bio/issues/15) |
|  | [Why you are not a copy of your parents](prompts/intro-to-bio/open/meiosis-crossing-over.md) | Seminiferous tubule to crossed strands | [#16](https://github.com/gabrycina/open-bio/issues/16) |
|  | [What made Mendel's peas wrinkled](prompts/intro-to-bio/open/mendel-pea-genetics.md) | Open pea pod to branching enzyme | [#17](https://github.com/gabrycina/open-bio/issues/17) |
|  | [The master switch for building an eye](prompts/intro-to-bio/open/pax6-eye-genetics.md) | Human eye to pax6 on dna | [#18](https://github.com/gabrycina/open-bio/issues/18) |
| Cells that talk | [Adrenaline at the door of a cell](prompts/intro-to-bio/open/gpcr-adrenaline.md) | Liver tissue to binding pocket | [#19](https://github.com/gabrycina/open-bio/issues/19) |
|  | [How insulin opens the door for sugar](prompts/intro-to-bio/open/insulin-signaling-glut4.md) | Muscle with capillaries to glut4 gate | [#20](https://github.com/gabrycina/open-bio/issues/20) |
| Nerves, muscle and heart | [The spark that runs along a nerve](prompts/intro-to-bio/open/neuron-action-potential.md) | Nerve bundle to the gate | [#21](https://github.com/gabrycina/open-bio/issues/21) |
|  | [How one nerve cell talks to the next](prompts/intro-to-bio/open/synapse-neurotransmitters.md) | Brain tissue to open pore | [#22](https://github.com/gabrycina/open-bio/issues/22) |
|  | [What pulls when a muscle pulls](prompts/intro-to-bio/open/sarcomere-muscle.md) | Muscle to one head | [#23](https://github.com/gabrycina/open-bio/issues/23) |
|  | [What sets the beat of a heart](prompts/intro-to-bio/open/cardiac-action-potential.md) | Heart to pore a drug can block | [#24](https://github.com/gabrycina/open-bio/issues/24) |
| Organs at work | [Where air becomes breath](prompts/intro-to-bio/open/alveolar-gas-exchange.md) | Lung to oxygen on heme | [#25](https://github.com/gabrycina/open-bio/issues/25) |
|  | [How a kidney cleans your blood](prompts/intro-to-bio/open/nephron-filtration.md) | Kidney to water in single file | [#26](https://github.com/gabrycina/open-bio/issues/26) |
|  | [Why bones are strong and why they are always being rebuilt](prompts/intro-to-bio/open/collagen-bone.md) | Thigh bone end to glycine core | [#27](https://github.com/gabrycina/open-bio/issues/27) |
|  | [The gut that rebuilds itself every week](prompts/intro-to-bio/open/intestinal-crypt-wnt.md) | Gut lining to beta-catenin at work | [#28](https://github.com/gabrycina/open-bio/issues/28) |
| Cancer and cell fate | [How a tumor breaks loose](prompts/intro-to-bio/open/tumor-invasion-her2.md) | Breast duct with a tumor to her2 and the antibody | [#29](https://github.com/gabrycina/open-bio/issues/29) |
|  | [The first drug aimed at one cancer mistake](prompts/intro-to-bio/open/bcr-abl-imatinib.md) | Blood smear to imatinib in the pocket | [#30](https://github.com/gabrycina/open-bio/issues/30) |
|  | [The death that shapes a body](prompts/intro-to-bio/open/apoptosis-worm.md) | Worm to the safety catch | [#31](https://github.com/gabrycina/open-bio/issues/31) |
|  | [Turning back the clock of a cell](prompts/intro-to-bio/open/ips-cell-reprogramming.md) | Skin to oct4 and sox2 on a nucleosome | [#32](https://github.com/gabrycina/open-bio/issues/32) |
| Immunity | [How an antibody finds its target](prompts/intro-to-bio/open/antibody-antigen.md) | Germinal center to contact loops | [#33](https://github.com/gabrycina/open-bio/issues/33) |
|  | [The proteins that punch holes in bacteria](prompts/intro-to-bio/open/complement-attack.md) | Bacteria in blood to inside the pore | [#34](https://github.com/gabrycina/open-bio/issues/34) |
| Microbes and viruses | [How a virus talks its way in](prompts/intro-to-bio/open/virus-entry-endocytosis.md) | Airway lining to sugar grip | [#35](https://github.com/gabrycina/open-bio/issues/35) |
|  | [A virus that lands like a spacecraft](prompts/intro-to-bio/open/bacteriophage-infection.md) | Colony with plaques to needle through the wall | [#36](https://github.com/gabrycina/open-bio/issues/36) |
|  | [Four ways to stop HIV](prompts/intro-to-bio/open/hiv-drug-targets.md) | Lymph tissue to active site | [#37](https://github.com/gabrycina/open-bio/issues/37) |
|  | [How penicillin breaks a bacterium](prompts/intro-to-bio/open/penicillin-cell-wall.md) | Petri dish to drug in the active site | [#38](https://github.com/gabrycina/open-bio/issues/38) |
|  | [The motor that lets bacteria swim](prompts/intro-to-bio/open/bacterial-flagellum.md) | Drop of pond water to filament wall | [#39](https://github.com/gabrycina/open-bio/issues/39) |
| Tools of discovery | [How we read and copy DNA](prompts/intro-to-bio/open/dna-sequencing-pcr.md) | Tube of DNA to last letter | [#40](https://github.com/gabrycina/open-bio/issues/40) |
|  | [Scissors that read](prompts/intro-to-bio/open/crispr-gene-editing.md) | Cell in a dish to the cut | [#41](https://github.com/gabrycina/open-bio/issues/41) |
|  | [The jellyfish light that shows cells at work](prompts/intro-to-bio/open/gfp-fluorescence-imaging.md) | Jellyfish to glowing core | [#42](https://github.com/gabrycina/open-bio/issues/42) |
<!-- /open -->

## Run it

You need Node 24 or newer.

```bash
git clone https://github.com/gabrycina/open-bio && cd open-bio
npm install
npm run dev
```

`npm run new-scene -- my-scene` gives you a small working scene to change. [AGENTS.md](AGENTS.md) explains how scenes work, for people and for coding agents.

## Where the course comes from

The lessons cover every idea we noted across the lectures of a university introductory biology course, [MIT 7.016](https://ocw.mit.edu/courses/7-016-introductory-biology-fall-2018/), plus a few beyond it. [`curriculum/mit-7016-map.json`](curriculum/mit-7016-map.json) lists which lesson covers which idea and links to the moment in the lecture. All words here are our own, and Open Bio is not connected to MIT.

If you want something else, these are excellent: [PDB-101](https://pdb101.rcsb.org) for molecules of the month, [PhET](https://phet.colorado.edu) for simulations, [Allen Cell Explorer](https://www.allencell.org) for real cells under the microscope.

## License

The code and the lessons are [MIT](LICENSE). Structures from the Protein Data Bank are CC0. The typeface is Mona Sans, under the Open Font License.
