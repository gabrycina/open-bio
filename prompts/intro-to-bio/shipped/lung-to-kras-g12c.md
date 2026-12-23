# From a lung tumor to the drug that stops it

The exact prompts behind [`src/scenes/lung-to-kras-g12c/`](../../../src/scenes/lung-to-kras-g12c/), run with Claude Opus 5.6. They are kept as written, so you can see how much a prompt has to say and how much the model still had to work out.

## First prompt

> Build a single-page interactive 3D WebGL web app (HTML + Three.js, zero build step or clean Vite app) that creates a continuous, logarithmic camera zoom from a human organ all the way down to an FDA-approved drug docked inside a protein's atomic binding pocket — inspired by a multi-scale scientific flythrough.
>
> Use a real, scientifically accurate drug-discovery story:
> - Target: Human KRAS G12C (a famous cancer-driving protein)
> - Drug: Sotorasib (AMG 510), the first FDA-approved KRAS G12C inhibitor, bound inside the Switch-II pocket (reference structure: RCSB PDB 6OIM).
>
> Structure the continuous zoom across 6 seamless cross-faded scales controlled by mouse scroll, a smooth bottom scrub slider, and a "Play 15s Flythrough" button (with smooth easing so I can screen-record a 15-second video):
> 1. Organ scale (~10 cm): Translucent anatomical lung lobe with bronchial tree and a highlighted tumor nodule.
> 2. Tissue scale (~500 µm): Dense vascularized tumor microenvironment with blood vessels and clustered cells.
> 3. Single-cell scale (~15 µm): A translucent eukaryotic cancer cell with lipid bilayer membrane, nucleus, and active signaling cascades.
> 4. Membrane & signaling scale (~50 nm): Inner leaflet of the plasma membrane with lipid heads/tails and KRAS proteins anchored to the membrane.
> 5. Protein scale (~4 nm): Detailed 3D ribbon/surface representation of KRAS G12C (fetch real atomic coordinates from https://files.rcsb.org/download/6OIM.pdb if online, with a high-detail embedded fallback geometry so it always renders even offline), highlighting the Switch-II binding pocket and GDP/GTP site.
> 6. Atomic binding pocket (~5 Å / 0.5 nm): Close-up ball-and-stick view of Sotorasib docked in the Switch-II pocket, clearly showing the covalent bond to Cysteine-12 (Cys12) and key hydrogen-bond / hydrophobic pocket contacts with glowing subtle distance dashes.
>
> Visual & UX requirements:
> - Aesthetic: Bright, vibrant, high-contrast scientific editorial style (think Goodsell / Nature cover / warm cellular palette — emerald, coral, amber, cerulean, crisp ivory/soft-slate depth — NOT generic dark neon-cyan sci-fi).
> - Minimal, clean HUD: Top-left title + current scale name; top-right live logarithmic scale bar (10 cm → 1 mm → 10 µm → 100 nm → 5 nm → 5 Å) and one-line plain-English biology caption that updates per scale; bottom subtle scrubber + Play/Pause 15s flythrough + Hide UI button (for clean video recording).
> - Performance: Silky 60fps with instanced meshes, smooth depth-of-field/fog transitions between scales so there are never jarring pop-ins, and responsive orbit/drag inspection at any zoom level.

## Second prompt

> Can you do the video for me, the zoom, cinematically with no GUI showing up, just very clear? Figure out where there are bad moments like things are cutting out or transitions not working well or not aesthetically pleasing. Fix it. And then come back with the final video and version.

## What changed afterwards

The scene first shipped as a page of its own. For Open Bio it was split into one file per scale, moved into a web worker, given a white background, and every claim got a source.
