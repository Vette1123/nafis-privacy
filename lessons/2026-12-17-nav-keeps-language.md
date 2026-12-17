# The nav keeps the language the reader is shown

## What
- Rule from the owner: the language changes only when the English / العربية toggle is tapped, never because a header link was followed.
- Audit after the same bug on masareef-privacy: every nav and brand link on every page type (go, go-ar, features, features/en, privacy, terms, delete-account, delete-data) already targets its own language (`features/en` for English), so cause 1 (an English link to an Arabic-only URL) did not apply.
- Cause 2 did apply: `lang-pick.js` fell back to `navigator.language` when no toggle was stored, so an English page on an Arabic phone flipped to Arabic on the next page (and `features/en` bounced to `features`).
- Fix: `lang-pick.js` stores the language it resolved in `sessionStorage` (`nafis-privacy-shown`) and uses it before the phone locale. Order: `#ar-`/`#en-` anchor, toggle (localStorage), crawler, Arabic install URL, last shown, phone language. Only the toggle writes localStorage.
- Tests: `scripts/lang-pick.test.mjs` (the real file in a `vm`, 8 cases; 3 red before the fix) and `scripts/nav.test.mjs` (every built page's nav and brand targets, active marker).
- Policy pass: the Pro account's sessions record the sign-in IP address and device type (server `ip_address`, `user_agent` columns); policy and delete-account now say so. "More from us" and shop contact links are named under external links.

## Mistakes
- Assumed the port needed the nav change; the nav was already right. Reading the built pages first showed which half of the sister fix applied.
- The nav test cannot go red on the old code, because the old nav was correct. It was seen red by mutating the header partial (English Features link to the Arabic URL): 2 of 3 failed.
- `nafis-server` code comments say the app calls `identifyUser()` for PostHog; the app has no such call. Policy claims come from the app code, never from a sibling's comment.

## What worked
- Running the real `lang-pick.js` in `vm` with a fake browser: no jsdom, no dependency.
- Copying the old file over the new one for the red run instead of stashing in a shared tree.

## Rule
A language choice is made by the toggle alone. Any new page type gets its nav links tested in `nav.test.mjs`, and `lang-pick.js` changes get a case in `lang-pick.test.mjs`.
