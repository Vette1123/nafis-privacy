# Feature pages: depth for "Crawled, not indexed"

## What

Google crawled four English Nafis feature pages on mohamedgado.com (gold-news, gold-price-today, gold-portfolio, silver-platinum-crypto) and left them out of the index. The pages were clean (200, self-canonical, `index, follow`) and not near-copies. They were thin: gold-news had 237 words in `<main>`.

All 10 features now have `how`, 2-3 `sections` and 7-9 FAQs in English and Arabic. The hub has an intro. English pages went to 738-1,040 words in `<main>`, Arabic pages to 551-765. `slug`, `title`, `description`, `h1` and `lede` are unchanged. `scripts/features.test.mjs` enforces 700 words for English and 550 for Arabic; it failed on 20 pages before the content was written and passes after.

## Mistakes

- The Arabic steps said «افتح الأسواق», but the app's tab is «الأسعار» (`tabMarkets` in `nafis/lib/i18n/strings.ts`). A how-to step that names a tab the reader can't find is worse than no step. All 8 uses, including the old «شاشة الأسواق» screenshot alt, now say «الأسعار». Check UI nouns against the app's own i18n strings, not against the site's older copy.
- Two pages already had a steps block under the default "How it works" heading. Adding `how` would have produced two identical h2s, so the old blocks got their own `stepsH`.

## What worked

- Checking claims against the app's strings (nisab ≈85 g, 2.5%, hawl), and against the page's previous copy (the street-dollar gap alert), before shipping.
- The digest copy says "at a time you can set" rather than the listing's "9am", because the app has a digest-time setting.

## Rules

- A clean but thin "Crawled, not indexed" page needs words in `<main>`.
- UI names in how-to copy come from the app's i18n file.
