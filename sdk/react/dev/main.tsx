import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { MenuAdminWidget } from "../src/index";
import type { MenuSdkConfig } from "../src/index";

function Playground() {
  const [theme, setTheme] = useState<MenuSdkConfig["theme"]>("light");
  const [mounted, setMounted] = useState(true);

  const config: MenuSdkConfig = {
    apiUrl: "http://localhost:4000",
    token: "dev-playground-fake-token",
    theme,
  };

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <h1>sdk/react playground</h1>
      <p>
        Rendered inside &lt;StrictMode&gt;, which double-invokes effects in
        development — if the widget's mount/unmount weren't clean, this would show up
        as a duplicated widget or duplicate network requests.
      </p>

      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <button type="button" onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}>
          Toggle theme (currently {theme})
        </button>
        <button type="button" onClick={() => setMounted((m) => !m)}>
          {mounted ? "Unmount widget" : "Mount widget"}
        </button>
      </div>

      {mounted && <MenuAdminWidget config={config} />}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Playground />
  </StrictMode>
);
