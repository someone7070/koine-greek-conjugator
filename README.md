# koine-greek-conjugator

A dependency-light HTML, CSS, and JavaScript project scaffolded by camelAI.

## Structure

- Edit the browser experience in `public/index.html`, `public/styles.css`, and `public/main.js`.
- `worker.js` serves static assets and falls back to `index.html` for browser routes. It is also the upgrade seam for small server endpoints.
- `bun run build` copies deployable assets into `build/client` and writes the Worker manifest to `build/server`.

This starter is best for client-only experiences. If the product needs durable records, accounts, a shared leaderboard, or multiplayer state, the `crud` template is usually the better foundation.

## Installable GitHub Pages preview

Public preview (once Pages is enabled): https://someone7070.github.io/koine-greek-conjugator/

Open the URL in Chrome on Android and choose **Install app** or **Add to Home screen** (browser wording varies). The stand-alone app has a version bar and a check-for-updates button. After the first online load and successful service worker setup, the current self-contained learning screens work offline; remote fonts fall back to system fonts.

Development remains on `main`. To publish an updated committed release, increment the visible app version in index.html, pwa.js, version.json and the cache version in sw.js, then run `scripts/publish-pages.sh`. GitHub Pages serves only the `public/` directory mirrored on `gh-pages`; historical reference material is never included.

This v001 public preview is the preserved CamelAI prototype with an installable app shell, **not** Milestone 1. The audit's known exercise limitations remain.
