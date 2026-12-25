# No gold price table without a licence

## What

People reach `gold-price-history` by searching "dubai gold price history monthly", and the page shows no
price. A table of monthly averages was the plan. No source allowed it, so the page got a true answer
instead: the app reads in dirhams, by karat, with a grid of monthly moves.

## Mistakes

- None shipped. The plan was half designed before the terms were read; read them first.

## What worked

Checked on 25 Dec 2026, so nobody checks again soon:

- IMF Primary Commodity Prices (`api.imf.org`, PCPS, `G001.PGOLD.USD.M`): answers without a key, but the
  terms ask for written permission (copyright@imf.org) for possible commercial reuse, and bar automated
  bulk download. The app sells a subscription.
- DBnomics mirrors that series and stops at June 2025.
- World Bank Pink Sheet: the bank's own datasets are CC BY 4.0, but nothing read says that covers the
  gold series. Its xlsx was not opened.
- The app's own history comes from a public chart feed with no licence to republish.

## Rules

- A price on a public page needs a source whose terms allow it, named on the page.
- Older days in the app come from the world gold price in the home currency. Say so wherever a page
  promises a local history.
