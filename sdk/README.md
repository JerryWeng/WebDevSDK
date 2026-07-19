# Menu SDK

An embeddable menu-management widget: point it at a restaurant's menu API and a
container element, and it renders a full CRUD UI (list, add, edit, delete) that's
visually and behaviorally isolated from whatever page it's dropped into.

This is the top-level integration guide. For implementation-level detail on either
package, see [`core/README.md`](./core/README.md) and [`react/README.md`](./react/README.md).

## Which package do I use?

| You're building with... | Use | Import |
| --- | --- | --- |
| Plain HTML/JS, or any non-React stack | [`@menu-sdk/core`](./core) | `import { mount } from "@menu-sdk/core"` |
| React | [`@menu-sdk/react`](./react) | `import { MenuAdminWidget } from "@menu-sdk/react"` |

`@menu-sdk/react` is a thin wrapper around `@menu-sdk/core` — it contains no logic of
its own beyond calling `mount()`/`unmount()` inside a `useEffect`. Both packages ship
the exact same widget; pick based on your host app's stack, not on features.

## Quickstart: plain JS / any framework (`@menu-sdk/core`)

```html
<div id="menu-widget"></div>
<script type="module">
  import { mount } from "https://your-cdn.example.com/menu-sdk-core.js";

  mount(document.getElementById("menu-widget"), {
    apiUrl: "https://api.your-backend.example.com",
    token: sessionStorage.getItem("menuAdminToken"), // scoped credential, from your own auth — alone identifies the restaurant
    theme: "light",
  });
</script>
```

`mount()` returns `{ unmount() }`. Call `unmount()` when you remove the widget
(SPA route change, closing a modal, etc.) to clean up its DOM and stop it from
holding references.

See [`restaurant-site/admin.html`](../restaurant-site/admin.html) +
[`admin.js`](../restaurant-site/admin.js) for a complete working example — a static,
no-build-tool host page with the SDK embedded.

## Quickstart: React (`@menu-sdk/react`)

```tsx
import { MenuAdminWidget } from "@menu-sdk/react";

function ManageMenuPage() {
  return (
    <MenuAdminWidget
      config={{
        apiUrl: "https://api.your-backend.example.com",
        token: useAuthToken(), // however your app supplies a scoped credential — alone identifies the restaurant
        theme: "light",
      }}
    />
  );
}
```

Passing `config` as a fresh object literal every render is fine — the widget only
remounts when `apiUrl`, `token`, or `theme` actually change value.

## Config reference

```ts
interface MenuSdkConfig {
  apiUrl: string;        // base URL of the menu-items REST API
  token: string;         // scoped credential identifying which restaurant's menu this host can manage
  theme?: "light" | "dark"; // defaults to "light"
}
```

- **`token` is always supplied by the host, never hardcoded in the SDK.** The SDK
  doesn't know or care how you obtained it — session storage, a cookie-backed
  endpoint, wherever your app keeps its auth state. See ["Sensible identity/credential
  handling"](../CLAUDE.md) in the project spec for the reasoning.
- There is no separate `restaurantId` field — the token alone determines which
  restaurant's menu is loaded and which one writes are scoped to. Earlier versions of
  this SDK also took a `restaurantId` and sent it as a query param, but the backend
  always derived the restaurant from the token anyway; a `restaurantId` that didn't
  match the token was either silently ignored or (worse) a source of confusion, so it
  was removed rather than reconciled. See [`NOTES.md`](../NOTES.md).
- `token` is sent as `Authorization: Bearer <token>` on every request — see
  [`core/README.md`](./core/README.md#architecture) for exactly how.

## Style isolation

The widget renders inside a Shadow DOM subtree attached to your container element:

- Its CSS can't leak out into your page, and your page's CSS can't leak in — including
  inherited properties like `color`/`font-family`, which are explicitly reset at the
  shadow boundary.
- Nothing is written to `<head>`, `window`, or `document` outside the container.

Full detail and how it's verified: [`core/README.md` → "How isolation works"](./core/README.md#how-isolation-works).

## Loading, errors, and slow networks

The widget manages its own loading/error/saving states internally — you don't need to
build any of this:

- Shows a loading state while the initial menu list fetches.
- Failed requests (create/update/delete, or the initial load) surface an inline error
  in the widget rather than throwing uncaught — a flaky network doesn't crash your
  page.
- Save actions (`Add item`, `Save` on an edit) disable themselves while in flight, so a
  slow response can't be double-submitted.
- The list refetches automatically when its tab regains visibility, so edits made
  elsewhere (another tab, another admin surface) show up without a reload. This never
  interrupts the user: it only runs from the list view with nothing in flight, and a
  failed background refetch keeps the current list rather than surfacing an error.

## Getting the built file into your host site

`@menu-sdk/core` builds to a single ESM file with no runtime dependencies
(`dist/menu-sdk-core.js`) that any `<script type="module">` can import directly — no
bundler required on the host side.

```bash
cd core && npm run build   # -> core/dist/menu-sdk-core.js
```

In this repo, [`restaurant-site`](../restaurant-site) vendors a copy of that file
(`restaurant-site/vendor/menu-sdk-core.js`) rather than referencing `sdk/core/` by
relative path, since it's meant to stand in for a genuinely separate, separately
deployed site. In a real deployment, you'd host this file on a CDN and import it by
URL instead of copying it — same idea as any third-party embeddable widget script.

`@menu-sdk/react` is meant to be installed as a normal package dependency
(`npm install @menu-sdk/react`) in a React app's existing build — it's not designed to
be loaded via `<script>` tag. `react`/`react-dom` are peer dependencies; the widget
uses your app's own React, not a bundled copy.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Widget shows a loading spinner forever | `apiUrl` unreachable, or the backend doesn't have CORS enabled for your host's origin. Check the Network tab for a failed/CORS-blocked request to `{apiUrl}/menu-items`. |
| Widget shows an inline error immediately | `apiUrl` or `token` is wrong, or the backend rejected the request — check the error text and the Network tab response body. |
| Nothing renders, no error, no console output | If loaded via `<script type="module">` on a static page, confirm the page is served over `http(s)://`, not opened via `file://` — browsers block module scripts on the `file://` origin. |
| `NotSupportedError: Failed to execute 'attachShadow'` | Only possible if you're calling into `@menu-sdk/core` directly and re-mounting onto a container some other code already attached a shadow root to for a different purpose. `mount()` itself is safe to call more than once on the same element (it reuses an existing shadow root) — this repo's `sdk/react` dev harness exercises exactly that under React StrictMode. |
| React: widget remounts on every parent render | You're depending on something other than `config`'s primitive fields somewhere upstream, or genuinely passing a different `token`/`apiUrl` each render (e.g. a token that's refetched on every render instead of cached). |

## What's deliberately not here

- No built-in auth/login flow — the SDK consumes a token, it doesn't obtain one. See
  [`NOTES.md`](../NOTES.md).
- No offline support or optimistic updates — every action waits for a real server
  response, so the UI always reflects what the backend actually persisted.
- No theming beyond the built-in `light`/`dark` toggle — deliberate, see
  [`restaurant-site`'s architectural decision](../CLAUDE.md) to keep the widget's
  interior unthemed as a visible proof of isolation.
