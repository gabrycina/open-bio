# What a finished scene looks like

A pull request is merged when every line here is true. The first group is checked by `npm run check`. The rest is checked by looking.

## Checked by the computer

- [ ] The scene is one folder, `src/scenes/<slug>/`, and nothing outside it changed.
- [ ] `citations.json` is valid: at least three scales, each smaller than the one before, each with at least one claim.
- [ ] Every claim has a source and the exact place in that source. Every cited entry exists (`npm run check-sources -- <slug>`).
- [ ] Every data file is listed under `assets` with where it came from and a license we can use.
- [ ] Types, tests and the production build pass.

## Science

- [ ] Molecules come from the real structures named in the prompt, not from invented shapes.
- [ ] Nothing on screen makes a claim that is missing from `citations.json`.
- [ ] You opened each source and it says what the claim says.
- [ ] What the picture leaves out or changes is written under `simplifications`.
- [ ] Sizes on the ruler are true. If part of the zoom is shortened on screen, `simplifications` says so.
- [ ] No text, figures or models copied from textbooks, lectures or websites.

## Picture

- [ ] One unbroken zoom, with zero hard cuts. You cannot point to the frame where one scale becomes the next.
- [ ] Equal scrolling means equal magnification. The speed never jolts.
- [ ] Nothing pops in, flickers, or blocks the camera, at any point from 0 to 1.
- [ ] Every scale is readable in one second: one subject, two or three labels, saturated color only on what matters.
- [ ] White background and soft light, like the other scenes.
- [ ] Something happens near the end, and scrolling back undoes it.
- [ ] The last frame holds still and would work as a poster.

## Speed

- [ ] 60 frames per second on a recent laptop, through the whole flight.
- [ ] Ready in under 10 seconds.
- [ ] Data in the folder is under 3 MB.

## How to check the picture

`npm run shots -- <slug>` opens the scene in a real browser with Playwright and saves a picture of every scale and every hand-over to `shots/<slug>/`. Look at all of them at full size. Then play the whole zoom in the app twice, once watching the center and once watching the edges. Put the pictures of each scale in your pull request.
