# One date for the policy

## What
The policy's visible "Last updated" date moved to 30 December while its JSON-LD `dateModified` stayed on 27 December. `scripts/policy-date.test.mjs` now holds the three dates (Arabic, English, JSON-LD) equal.

## Mistakes
- The date was changed in the two places a reader sees and not in the one a search engine reads.
- This repo's own check passed. Only the portfolio's sweep saw the mismatch.

## What worked
One test that collects all three dates and fails unless there are exactly three and they match.

## Rules
A fact written more than once on a page gets a test that compares the copies, in the repo that owns the page.
