# Checking the biology

Pictures go live first. Then people who know the field check them, one fact at a time. This page is for those people. You need no knowledge of Git, and even one answer helps.

## Check something

1. Open [the map](https://openbiology.vercel.app/map?review) and press **Review**, wherever you are. The number beside each name is how many things are left to check there.
2. Each question flies you to the spot it is about, with a numbered pin on it. The claim, its source and the picture are in front of you together. Answer **Correct**, **Wrong** or **Not my field**. The keys 1, 2 and 3 do the same.
3. Press **Send**, say who you are, and send it through GitHub or as copied text. Your answers stay in your browser until then, so you can stop and come back.

Your name then appears next to everything you checked.

## What to look for

- [ ] Does the source say this, at the place given?
- [ ] Is it still what the field thinks?
- [ ] Is the size right?
- [ ] Is the caption fair to someone who knows nothing else about it?
- [ ] Does the picture mislead in a way that is not listed under "What the picture simplifies"?

Colors, empty space and slowed-down motion are fine if the page says so. A wrong shape, order, direction or number is not.

## Who can check

- People with a PhD in the field, or working toward one
- Medical doctors, for medical facts
- Authors of published work on the topic

You cannot check a picture you worked on, or one made by someone close to you. Judge it yourself, not with an AI.

## What happens to your answer

Nobody can mark something as checked by hand. The site works it out from the reviews, which are stored with a fingerprint of the exact text. If a fact is edited later, only that check is cleared. If the drawing changes, only the checks of the pictures are cleared.

If one expert says "wrong", the item shows as disputed. We then fix it, soften it, describe both views, or remove it.

## If you like pull requests

You can add your own review directly: your entry in `src/content/reviewers.json` and your answers under `reviews` in `src/atlas/reviews.json`. The Send page gives you each fingerprint in the text it copies.

## For maintainers

Before recording a review, confirm that the person is who they say. One of these is enough:

- `github-orcid`: their GitHub profile shows an ORCID that GitHub has verified
- `orcid-lists-github`: their ORCID page links to the GitHub account that sent the review
- `institutional-page`: a university or hospital page names them, and they confirmed from an address there

Then run this, check the result on the site, and commit the two changed files:

```bash
npm run record-review -- <issue number or text file> --id ada-lovelace --identity github-orcid
```

A good place to find reviewers is the scene's own source list: the authors of those papers know the subject best.
