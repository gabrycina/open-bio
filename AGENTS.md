# For coding agents

Open Bio is an open atlas of biology: one connected 3D map. React, Vite, TypeScript and three.js.

## The idea

An online map does not hold one giant picture. It holds places with exact positions, and small tiles that are fetched when you come close. This works the same way.

- A **place** is somewhere you can go: a cell, a ribosome, a base pair. It has a position inside its parent, a true size, and one or more drawings, from rough to fine. Which one is on screen depends only on how large it looks.
- A **view** is one idea, shown at a place: a camera position, notes, claims with sources, and what the picture simplifies. Something that happens over time has a story from 0 to 1 that can be played or dragged.
- A **pack** is a drawing, worked out ahead of time and stored as a small binary file. Nothing is modelled in the browser, so opening a place is a download and nothing else.

Not every idea is a zoom. Of the 173 on our list, 78 are processes, 36 are data, 27 are comparisons, 26 are places to look at, and 6 are about how sizes connect. The `kind` of a view says which.

## One look

There is one look: detailed, with matte colors, thin outlines and names on top. There is no switch. When the map comes to rest where a place or idea starts, a picture painted ahead of time in Blender, with real light and soft shadows, fades in exactly over the live drawing (`src/atlas/ui/Still.tsx`). It is gone the moment anything moves. Crowded cell scenes have no painted picture, because there the live drawing reads better (`LIVE` in `build/paint/scene.ts`). An idea without a camera position of its own (`shot`) shares the picture of its place.

A part marked `fine: true` gets a file of its own that loads after the rest, so mark whatever is atmosphere and keep whatever carries the idea. A part marked `crowd: true` fades away as its place fills the window, so it never stands in front of what somebody came to see. `signs` on a place are the printed names of its parts.

Names are printed straight on the picture, as on a paper map: no cards. `tone` tints a name like the thing it names, or makes it white on something dark. A large thing carries its name, a smaller one has it just below, and one too small to see gets a dot. If the centre of a place is busy, give `label` a calmer point.

Colors come from `src/atlas/palette.ts` and nowhere else. One thing keeps one color wherever it appears.

## What keeps it fast

- **At rest it does nothing.** When nothing moves, no frames are drawn. If you add something that changes the picture, call `wake()`, or it will not show.
- **Fewer pixels in motion, all of them at rest.** `src/atlas/engine/screen.ts` does this.
- **Nobody waits for what they do not see.** `fine` parts have a file of their own. Lists take their pictures from one shared sheet (`minis.webp`), tiles from `tiles/`, and only an open card loads the large one. All three come from `npm run thumbs`.
- **Few triangles.** Round things are `balls`, two triangles each. A copy that is 60 pixels wide does not need 10,000. Check a new drawing with `npm run bake`, which prints its size.

## The page

The front page is `/` and the map is `/map`. The front page has its own folder, `src/landing/`, and loads the 3D code only after everything on it has arrived.

The live site counts visits with PostHog (`src/analytics.ts`): no cookies, no recordings, nothing that people type. Your copy counts nothing.

It is laid out like an online map, because people already know how to use one: a slim rail, a search box, a panel and the map. When a design choice is open, look at how Apple Maps and Google Maps solve it first.

Finding the way follows five rules. Keep them when you add something:

- **One path:** all topics, a topic, an idea. The same path leads back.
- **Back is always at the top left of the panel**, and names where it goes.
- **On is always the black button at the bottom**, and names what comes next: the next idea, or the next smaller place.
- **Each control appears once.** Before adding a button, look for the one that does it already.
- **The panel and the map agree.** Zooming by hand moves the panel along, `+` goes where the black button goes, and an idea somebody has zoomed away from offers the way back.

The page itself is black on white. The map holds all the color, its backdrop is pure white, and gray is only for thin lines and quiet text. Everything lies flat, like the ChatGPT app: one thin line around a control, a solid black circle or pill for the main action, and no shadows.

## Where things are

| Path                                                | What it holds                                               |
| --------------------------------------------------- | ----------------------------------------------------------- |
| `src/atlas/places.ts`                               | every place                                                 |
| `src/atlas/palette.ts`                              | every color                                                 |
| `src/atlas/topics.ts`                               | every topic, grouped into areas                             |
| `src/atlas/views/*.ts`                              | the ideas, one file for each topic                          |
| `build/atlas/places/*.ts`                           | the code that draws the packs                               |
| `build/atlas/data/`                                 | measured structures, slimmed down                           |
| `src/atlas/molecules.ts`, `build/atlas/molecule.ts` | places that show one molecule, and the tools that draw them |
| `build/paint/`                                      | turns a place into a Blender scene and paints it            |
| `src/atlas/packs/`, `thumbs/`, `painted/`           | made by the commands below; commit them                     |
| `src/atlas/engine/`                                 | the camera, loading and drawing; runs in a worker           |
| `src/atlas/ui/`                                     | the page: panel, search, review                             |
| `src/landing/`                                      | the front page; its pictures come from `npm run media`      |
| `src/atlas/reviews.json`                            | what experts have checked                                   |

## Commands

```bash
npm install
npm run dev                             # the site
npm run bake [-- name]                  # draw the packs again
npm run look -- dna the-cell-swallows@0.5   # pictures of places, or of moments in a view, in shots/atlas
npm run thumbs [-- name]                # the small pictures in the panel
npm run paint -- <id>                   # paint the picture at rest again (needs Blender, free)
npm run film [-- name]                 # the moving pictures of the README, in docs/ (needs libwebp)
npm run media [-- name]                 # the pictures and loops of the front page (needs ffmpeg, libwebp)
npm run tour [-- name]                 # the two recordings of the page in the README
node scripts/get-pdb.mjs 1abc           # fetch a structure from the Protein Data Bank, slimmed down
npm run check                           # types, formatting, tests, build
npm run check-sources -- atlas          # do the cited entries exist?
```

## Adding an idea

1. If it needs a new place, add it to `places.ts` after its parent, draw it in `build/atlas/places/`, and register the pack in `build/atlas/bake.ts`.
2. Add the view to its topic's file. `idea` repeats the sentence of the idea, word for word. New ideas have theirs in `src/atlas/wanted.ts`: add a line there first if yours is missing.
3. `npm run bake`, `npm run look`, open every picture, and fix what is wrong. Repeat. Code that runs is the start, not the end.
4. Give each claim a `look`, so a reviewer is taken to the right spot. `mark` is where its pin goes.
5. `npm run thumbs -- <id>` and `npm run check`. If you have Blender, `npm run paint -- <place id>` too. It is fine to leave that to us.

To show one molecule, start from `build/atlas/places/proteins.ts`: ribbons, surfaces, sticks and balls are ready to use, and `POINTS=1 npm run bake -- <name>` prints where named parts ended up, for notes. Before painting, `HD=1 npm run bake -- <name>` makes finer surfaces for Blender only (in `.fine/`, not committed).

An idea of kind `data` also needs a chart. Give it to the view as `board`: plain data in one of the forms listed under charts in `src/atlas/types.ts` (bars, split, spans, lines, ladder, dots). `src/atlas/ui/charts.tsx` draws all of them, at panel width and on phones. Plot only numbers you read in the source. If a curve or a position is a sketch, say so under `simplified`. A chart about one thing is black; two kinds are `blue` and `brick`, which stay apart for color-blind readers.

A place marked `quiet` is a bench: it is shown alone, off to the side of its parent. Use it for things laid side by side. Zooming out of a bench leads back to its parent.

## Rules

- **No claim without a source you opened**, and the exact place in it. If you cannot find one, drop the claim.
- **Measured shapes where they exist.** Where something is drawn by hand, say so under `simplified`.
- **The story decides, time decorates.** What happens depends on the story value alone, so dragging back undoes it.
- **Never write review records.** Only people with the right background check facts.
- **Copy nothing** from textbooks, lectures or websites. OpenStax does not allow its book to be fed to AI models: link its pages, but do not load them.
- **It is an atlas, not a course.** Say topic and idea, never lecture or lesson, and do not name the course on the site.
- **Titles are the standard term.** Name an idea or a place as a textbook index would: "Receptor-mediated endocytosis", not "The cell swallows". No riddles, no metaphors, no "it". The caption below explains it in plain words. The title is also the address of the idea.
- **Plain words below the title.** Short sentences, no jargon that the picture does not explain.
- Keep three.js out of what `src/atlas/ui/` imports. It belongs to the worker, so the page itself opens at once.

## The two older zooms

`src/scenes/` holds two long zooms made before the map, with their own engine in `src/engine/zoom.ts` and `src/viewer/`. They still work and are linked from the home panel. Do not build new ones.
