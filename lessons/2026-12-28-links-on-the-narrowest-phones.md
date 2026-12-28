# Links on the narrowest phones (28 Dec 2026)

## What

- On a phone the footer links had a 44 px minimum height and no padding, so a link that wrapped to two lines touched the next one. Two or three links read as one paragraph. They now have 11 px above and below: one line is still at least 44 px, two lines keep their gap.
- The menu has four links, one more than the other apps, and nobody measured it: "Terms" ran 74 px past the bar at 320 px, 34 px at 360 and 4 px at 390, the most common phone width. Links take 10 px of side padding up to 430 px, and 6 px with 13 px text up to 350 px.
- Both rules are held by tests in `scripts/partials.test.mjs`, seen failing without the rule.

## Mistakes

- `min-height` was taken as spacing. It is spacing only while the label fits on one line.
- The fault was found by accident, while measuring the footer. The page itself did not scroll sideways, so every "no sideways scroll" check passed over it.

## Rules

- A tap target gets its height from padding, with `min-height` as the floor.
- A menu is measured against its own bar. A page that does not scroll sideways can still cut a link off.
