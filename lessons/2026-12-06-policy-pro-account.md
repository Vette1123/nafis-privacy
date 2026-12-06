# Policy caught up with Nafis Pro (1.47)

## What

The policy (dated 19 Nov, "covers 1.18.0") still said "no accounts, no server of ours" and "no push token is sent". The 1.47 app ships Google/Apple sign-in, cloud backup (`/api/snapshot`), shared family vaults, server price alerts (`/api/push`), invites, RevenueCat, a biometric App Lock, and nearby jewellers through the Nafis server (TomTom, Foursquare, Geoapify). The paywall links this page, so App Review reads it.

Both languages now cover: the Pro section in §8 (what the server stores, encryption at rest, not end-to-end), server alerts in §6, the jewellers lookup in §4, approximate-only location and biometrics in §10, the iOS permissions, account deletion order in §12, eight new third parties in §3 and §15, and iOS as a shipped app. Dated 6 Dec, covers 1.47.0. `scripts/policy-pro.test.mjs` pins it: red on the old page, green on the new.

## Mistakes

- The policy was last reviewed before Pro landed (23-26 Nov). Nothing tied a new server route or SDK to a policy review, so for two weeks the page contradicted itself ("no accounts" in §1, a delete-account link in §12).

## What worked

- Checked every claim against `origin/main` code before writing: `.identify(` is never called, so analytics really are anonymous; `purge.ts` gives the deletion order; `auth/keys.ts` encrypts signing keys, not snapshots, hence "not end-to-end".

## Rules

- A new `/api/*` route, data-touching SDK or permission in the app means a policy edit in the same week, in both languages.
