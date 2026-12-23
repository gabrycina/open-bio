# How a T cell recognizes a threat

The exact prompt behind [`src/scenes/lymph-node-tcr/`](../../../src/scenes/lymph-node-tcr/), run with Claude Opus 5.6. It is kept as written. It asked for a video; the same code now runs live.

> Build a 15-second, 1920×1080, 60fps continuous 3D multi-scale zoom video (MP4) using the exact same visual language, lighting, rendering pipeline, and smooth continuous camera dolly as our previous lung-to-protein zoom.
>
> Subject: Immune cell interactions inside a human lymph node — the command center where an adaptive immune response begins.
>
> ## Continuous 5-scale zoom choreography (15s total, zero hard cuts, smooth logarithmic zoom)
>
> 1. Scale 1 (0–3s) — Whole Lymph Node (~1 cm)
>    - A translucent, sculpted bean-shaped lymph node suspended along delicate pale-gold afferent lymphatic vessels and a fine branching blood capillary network against a deep dark scientific backdrop.
>    - Subtle subsurface scattering hints at organized internal compartments glowing softly inside the capsule.
>
> 2. Scale 2 (3–6s) — Cortex & Paracortex (~1 mm)
>    - Camera passes smoothly through the fibrous outer capsule into the lymph node's interior architecture.
>    - Distinct spherical B-cell follicles with luminous germinal centers (cool cyan/teal) line the outer cortex, transitioning inward into the dense paracortex (T-cell zone) woven with a fine, glowing fibroblastic reticular cell (FRC) scaffold.
>
> 3. Scale 3 (6–9s) — Dendritic Cell & T-Cell Scanning (~50 µm)
>    - Camera glides into the bustling paracortex.
>    - A large, stellate dendritic cell (warm amber/gold) with sweeping branching dendrites sits anchored on the reticular scaffold, surrounded by motile spherical naive T cells (cool electric blue/violet) actively migrating and scanning along its arms.
>
> 4. Scale 4 (9–12s) — The Immunological Synapse (~5 µm)
>    - One matching T cell arrests its motion and locks tightly onto a dendritic cell arm.
>    - The contact zone flattens into a luminous, concentric immunological synapse — a glowing ring-like membrane interface pulsing gently across the narrow intercellular cleft.
>
> 5. Scale 5 (12–15s) — Molecular Recognition: pMHC–TCR Handshake (~10 nm)
>    - Camera plunges into the synaptic cleft between the two lipid bilayer membranes.
>    - A detailed 3D MHC protein complex anchored in the dendritic cell membrane presents a bright coral-red antigen peptide fragment, locking cleanly into a matching T-cell receptor (TCR) + co-receptor on the opposing T-cell membrane.
>    - On contact, a crisp wave of golden intracellular signaling particles cascades downward into the T cell, holding cleanly for the final second.
>
> ## Visual & technical rules
> - Match the exact clean, high-craft scientific 3D aesthetic of the lung-to-protein zoom (dark editorial background, volumetric depth of field, subsurface scattering, biological organic motion, zero cartoon look).
> - Keep the frame completely clean — no clutter, no giant text overlays or busy HUD. At most a tiny, understated bottom-left scale bar + 2–3 word stage label (or completely text-free, matching the previous render).
> - Continuous camera path with smooth easing across every scale transition; zero flickering, clipping, or abrupt pops.
> - Output: 1920×1080, 60fps, 15.0s MP4 ready to upload directly to X.

## What changed afterwards

The scene was rebuilt for a white background and moved into a web worker. The numbers in the prompt were checked against sources, and the ones the scene uses are in its `citations.json`. New prompts in [`../open/`](../open/) ask for those sources up front.
