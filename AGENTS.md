# For coding agents

Open Bio is a site of interactive 3D biology lessons. Each lesson is one unbroken zoom from something visible to a molecule. React, Vite, TypeScript and three.js.

## Commands

```bash
npm install
npm run dev                         # the site
npm run new-scene -- <slug>         # start a scene from the template
npm run shots -- <slug> [0.3 0.5]   # pictures of every scale and hand-over, or of the moments you name
npm run poster -- <slug> 0.96       # save poster.webp and start.webp
npm run check                       # types, formatting, tests, build
npm run check-sources -- <slug>     # do the cited entries exist?
```

## How a scene works

A scene is a folder in `src/scenes/`. The site finds it by itself.

| File | What it holds |
|---|---|
| `scene.ts` | title, chapter, summary, and where along the zoom each scale is in view |
| `citations.json` | scales, captions, claims with sources, assets with licenses |
| `runtime.ts` | builds the 3D world and returns something that can draw any moment |
| other `.ts` files | one per scale |
| `poster.webp`, `start.webp` | best frame and first frame, made by `npm run poster` |

Read `src/scenes/_template/` first: it is a complete scene in about 200 lines. `src/scenes/lung-to-kras-g12c/` shows the quality to aim for.

Think of each scale as its own small world in its own unit (centimetres, micrometres, ångströms). `createZoomRuntime` in `src/engine/zoom.ts` flies one camera through all of them. At the end of a hop, the next world has grown to exactly the size and place where the last one left off, and one dissolves into the other.

## Rules

- **Progress decides, time decorates.** Anything that happens in the story depends on `u` or `progress`, so scrolling back undoes it. Use `time` only for drifting and breathing.
- **Scenes run in a web worker.** No `document`, no `window`, no network. Import data files from the scene folder.
- **Touch only your scene's folder.** If the engine needs a change, make it a separate pull request.
- **No claim without a source you opened.** If you cannot find one, drop the claim.
- **Never write review records or a status.** Only people with the right background check facts. The badge is worked out from their reviews.
- **Copy nothing** from textbooks, lectures or websites. OpenStax does not allow its book to be fed to AI models: link its pages, but do not load them.
- **Look at your pictures.** Run `npm run shots`, open every file, and fix what is wrong. Repeat. Code that runs is the start, not the end.
- Plain words on screen. Short sentences, no jargon that the picture does not explain.

The full list is in [`prompts/intro-to-bio/RUBRIC.md`](prompts/intro-to-bio/RUBRIC.md).
