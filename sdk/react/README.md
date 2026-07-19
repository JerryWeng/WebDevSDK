# @menu-sdk/react

Thin React binding over `@menu-sdk/core`. Contains no business logic of its own — it
exists purely to wrap `mount()`/`unmount()` in React's component lifecycle so a React
host can use the SDK idiomatically instead of calling `sdk/core` directly.

## Usage

```tsx
import { MenuAdminWidget } from "@menu-sdk/react";

function App() {
  return (
    <MenuAdminWidget
      config={{
        apiUrl: "https://api.example.com",
        token: "<scoped token supplied by the host, never hardcoded — alone identifies the restaurant>",
        theme: "light",
      }}
    />
  );
}
```

If `config` is built as an inline object literal (as above), that's fine — the
component only remounts the underlying widget when `apiUrl`, `token`, or `theme`
actually change value, not on every render.

## How it works

`MenuAdminWidget` renders a single empty `<div>`, refs it, and in a `useEffect` calls
`@menu-sdk/core`'s `mount(div, config)`; the effect's cleanup calls the returned
`instance.unmount()`. That's the entire component — see `src/MenuAdminWidget.tsx`.

## Development

`@menu-sdk/core` must be built first (`npm run build` in `sdk/core`) since this package
depends on it via `"@menu-sdk/core": "file:../core"`, which resolves to `sdk/core`'s
built `dist/` output, not its source.

```bash
npm install
npm run dev     # opens dev/index.html
```

The dev harness renders `<MenuAdminWidget>` inside `<React.StrictMode>` against a real
running `backend/` — StrictMode's development-only double-invoke of effects is a live
check that mount/unmount is actually clean (no duplicate shadow roots, no duplicate
requests). It also has controls to toggle `theme` (exercises remounting on config
change) and to conditionally unmount the widget (exercises cleanup).

```bash
npm run build    # type-check + Vite library build -> dist/menu-sdk-react.js (ESM)
```

`react` and `react-dom` are peer dependencies and are excluded from the built bundle —
the host app's own React is used, not a bundled copy.
