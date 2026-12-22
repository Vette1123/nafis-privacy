# Working zakat and gold calculators

## What
The zakat and gold price pages hold a real calculator, and Egypt, Saudi Arabia, Kuwait and Jordan each get a zakat page in both languages with that country's official source. `scripts/calculators.mjs` holds the maths once: tests run the same functions the page ships. Prices load in the browser from gold-api.com and open.er-api.com, and a hand-typed price always wins.

## Mistakes
- Drafted pages for Qatar, Oman, the UAE and Bahrain before finding that no official page of theirs could be read. They stay as currencies only.
- A live price needs the host's CSP to allow it. The page works from a local server and fails on mohamedgado.com unless `lib/csp.mjs` in portfolio-v1 lists both hosts, so that change ships together with this one.

## What worked
Checking one figure against an authority: with the day's prices the nisab matched the number on Kuwait Zakat House's own page.

## Rules
A country page exists only with that country's official text behind it. A new host in a page script means a CSP line and its test in portfolio-v1.

A new page also needs links from pages people already visit: the gold price, portfolio and tools pages were linked to the country calculators the same day, after a count showed 4 links to each.
