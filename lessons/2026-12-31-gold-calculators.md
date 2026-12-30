# A gold calculator page with no calculator

## What
`gold-tools` was titled "Gold Calculator" and held only text about the app. It now has a buying and selling calculator, and Egypt, Saudi Arabia and the UAE each get a page in both languages with their tax rule, a worked example and the official source. The maths is `goldDeal` in `scripts/calculators.mjs`, beside the zakat calculator and using the same prices, picker and CSS. The pages are in `scripts/gold-pages.mjs`.

## Mistakes
- The page shipped with a title promising something it did not do, and every site check passed. No check compares a title with what is on the page.
- The calculator opens with an empty making charge, so the first total is the gold plus tax only (in Egypt, the gold alone). A made-up default would have looked like a real charge.
- The UAE and Egypt rules were read in unofficial English translations published by the ministries themselves. tax.gov.ae did not answer, and uaelegislation.gov.ae refused the download.
- The Egyptian translation is dated January 2023. The law has been amended since, and those amendments were not read. The Tax Authority's statement of 4 June 2026 shows tax is still worked from the making charge.
- The first Egypt text said the tax follows agreed average making charges and stopped there. The same statement says the tax is collected at hallmarking only, so a buyer may see no tax line at all. The first read of the source was cut short; a reviewer who read to the end found it. Read an official text to its last line before stating its rule.
- `0,500` was read as 500 grams, because the thousands rule did not look at the leading zero. The zakat calculator had the same fault.
- Changing the country kept the old making charge and shop deduction, so 150 pounds became 150 riyals. Everything in the old currency is now cleared; a percent stays.
- `gold-tools` said its rate came "from this country's official text" and named no text. A test now asks every page with a tax box for its source.
- The first version was tested only as maths. The test now runs the shipped script against a form built from the page's own fields, and both languages were used in Chrome at 320 and 1280 px.
- The builder also writes `content/nafis-feature-pages.json` in the portfolio checkout, so a build here changes a second repo.

## What worked
Computing each worked example from `goldDeal` and pinning the four totals in a test. A tax divided by 10 in place of 100 turned two tests red.

## Rules
State a tax rule only with the official text open. A country without one gets an empty tax box the visitor fills in. New pages ship with the portfolio's key list in the same change.
