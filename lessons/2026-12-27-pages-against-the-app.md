# Two pages that did not match the app

## What
- The gold price page said Nafis covers Egypt and the Gulf, then offered Jordan. It now lists the 16 markets in
  `nafis-app/lib/markets/countries.ts`.
- The country zakat pages follow each country (85 g of 21K in Egypt, silver for cash in Saudi Arabia) and then point
  to the app, which always measures nisab on 85 g of pure gold. They now say so, and which figure to use.

## Mistakes
- The list of countries was typed into an answer and stayed as it was when the app gained markets.
- The zakat pages were checked against each country's authority and not against the app they recommend.
- A reviewer reported 26 countries. The file has 16; the number was counted again before it was published.

## What worked
- Reading `lib/vault/value.ts` and `lib/markets/countries.ts` beside the page.

## Rules
- A page that sends a reader to the app says where the app works differently from the page.
- A count from a review is counted again in the source.
