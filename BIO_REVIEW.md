# Checking the biology

Lessons go live as community drafts. Then people who know the field check them, one fact at a time. This page is for those people. You need about two minutes for one scale, and no knowledge of Git.

## Check a lesson

1. Open a lesson and press **Sources**, then **Check it yourself**. Or go straight to one of these:
   - [From a lung tumor to the drug that stops it](https://openbiology.vercel.app/review/lung-to-kras-g12c)
   - [How a T cell recognizes a threat](https://openbiology.vercel.app/review/lymph-node-tcr)
2. For each item you can judge, pick **Correct**, **Wrong** or **Not my field**. One item is already useful.
3. Say who you are and send it, through GitHub or as copied text.

Your name then appears next to every item you checked, with the date.

## What to look for

- [ ] Does the source say this, at the place given?
- [ ] Is it still what the field thinks?
- [ ] Is the size right?
- [ ] Is the caption fair to someone who knows nothing else about it?
- [ ] Does the picture mislead in a way that is not listed under "Simplified"?

Colors, empty space and slowed-down motion are fine if the lesson says so. A wrong shape, order, direction or number is not.

## Who can check

- People with a PhD in the field, or working toward one
- Medical doctors, for medical facts
- Authors of published work on the topic

You cannot check a scene you worked on, or one made by someone close to you. Judge it yourself, not with an AI.

## What the badge means

| Badge | Meaning |
|---|---|
| Community draft | Every claim has a source. No expert has checked it. |
| N of M facts checked | Independent experts have checked those items. |
| Expert checked | Every fact and picture was checked and none is disputed. |

Nobody can type a badge by hand. The site works it out from the reviews, which are stored with a fingerprint of the exact text. If a fact is edited later, only that check is cleared. If the drawing changes, only the checks of the pictures are cleared.

If one expert says "wrong", the item shows as disputed. We then fix it, soften it, describe both views, or remove it.

## If you like pull requests

You can add your own review directly: your entry in `src/content/reviewers.json` and your answers under `reviews` in the scene's `citations.json`. The review page gives you each fingerprint in the text it copies.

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
