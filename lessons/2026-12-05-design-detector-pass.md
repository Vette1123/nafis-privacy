# Design detector pass on every public page

## What

The impeccable detector, run rendered at 1280x800 and 390x844, flagged the shared partials.
Fixed at the source and rebuilt, the same pass as masareef-privacy and rafiq-privacy:

- `.note` lost its 3px gold side stripe; the hue moved into a full 1px border.
- Light `--faint` `#6e6247` → `#62573d`: 5.88:1 on `--bg-2`, was 4.95 (too close to AA).
- Measure: `.prose` 72ch → 62ch, and the wide two-column `.prose` grid's text column too.
- `text-wrap: pretty` on `li, dd, summary, figcaption`.
- The FAQ `+` sits in an 18px clipped square, so the open row's `×` no longer overflows.

`scripts/design.test.mjs` pins the partials (red 5/6 on the old ones, green 6/6).
`.impeccable/config.json` scopes the intentional hero grid and two static-only misreads, plus the cream palette, which is the brand (the app's Champagne light theme, `#F4EDDE`).

## Mistakes

- **66ch wasn't enough here.** The same cap that cleared masareef still read ~88 characters: the
  wide layout's `.prose` grid set its own `minmax(0, 72ch)` column over the cap, and 66ch of
  this text runs about 80 characters. Grep every `ch` width that touches the reading column, not
  just `.prose`.
- `partials.test.mjs` pinned the old 72ch column shape; it moved with the fix.

## What worked

- `pnpm build` + `pnpm check` after the partial edit: every page and the sitemap rebuilt from one source.


## Rules

- The reading-column cap lives in every grid that holds `.prose`; the design test checks each one.
