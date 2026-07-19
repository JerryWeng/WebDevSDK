# restaurant-site

A fictional restaurant marketing site — "Ember & Oak," a wood-fired BBQ spot. Plain
HTML/CSS/vanilla JS, no build tool, no framework. Unrelated in content and styling to
`backend/` and `menu-admin/`.

The public site (`index.html`) has no menu management — the Menu section is static
marketing copy. Menu management lives on a separate page, `admin.html`, reachable via
the "Manage Menu" link in the footer — that page embeds `@menu-sdk/core`, the
framework-agnostic SDK built in `sdk/core`.

## Run it

`admin.html` uses `<script type="module">`, which browsers block on the `file://`
origin — so unlike a purely static page, this site now needs to be served over HTTP:

```bash
npx serve .
```

(`open index.html` still works for browsing the public site alone, but won't work for
`admin.html`.)

`admin.html` talks to `backend/` directly (`http://localhost:4000` by default, see
`admin.js`) — start and seed the backend first (see `backend/README.md`).

## The SDK integration (`admin.html`)

`vendor/menu-sdk-core.js` is a copied build of `sdk/core`'s output — not a live
reference into `sdk/core/`. This site is meant to be a standalone codebase, the same
way a real restaurant's site wouldn't reach into another team's build output by
relative path; in a real deployment this file would instead be loaded from a CDN URL.

If `sdk/core` changes, re-sync the vendored copy:

```bash
cd ../sdk/core && npm run build
cp dist/menu-sdk-core.js ../../restaurant-site/vendor/menu-sdk-core.js
```

`admin.js` calls `mount()` with a hardcoded demo config (`apiUrl` and a placeholder
`token` — the token alone identifies the restaurant, there's no separate
`restaurantId`) — standing in for whatever a real host's authenticated session
would provide. See `NOTES.md` at the project root for why that's a deliberate
simplification here.
