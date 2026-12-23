# Which model to use

Use the strongest coding agent you can get, with vision, a terminal and a long working session.

- **Claude Opus 5.6** in Claude Code. Both shipped scenes were built with it.
- **GPT-6.3 Astra** in Codex, or another model of the same class. We have not built a scene with these yet, so tell us how it went.

## Why it matters here

A scene is a hard test of four things at once:

1. **Looking.** The model has to open its own screenshots, notice that a membrane looks like a carpet, and fix it. A model that cannot see its work stops at the first version that runs.
2. **Geometry.** Real protein coordinates, six nested coordinate systems and one camera have to agree to a fraction of a pixel. A small mistake shows as a jump.
3. **Honesty about facts.** It has to look a number up, keep the exact place it came from, and drop a claim it cannot support. Smaller models tend to fill the gap with something plausible.
4. **Staying power.** A good scene takes many rounds of drawing, looking and fixing.

## Settings that help

- Give it the whole prompt file, not a summary.
- Give it a browser. `npm run shots` works with an installed Chrome.
- Turn on the highest reasoning effort you can afford.
- Expect hours, not minutes. If the first pictures look good, ask what is still wrong with them.
- Look at the pictures yourself before you open the pull request. You are the last check.

Write the model you used in `modelUsed` in `citations.json`. If you built the scene by hand, write `none`.
