import { useState } from "react";
import "./App.css";
import { listMenuItems } from "./api/menuItems";
import { TokenLoginForm } from "./features/auth/TokenLoginForm";
import { useMenuItems } from "./features/menuItems/useMenuItems";
import { MenuItemList } from "./features/menuItems/MenuItemList";
import { MenuItemForm } from "./features/menuItems/MenuItemForm";
import type { MenuItem } from "./types";

type View = { mode: "list" } | { mode: "create" } | { mode: "edit"; item: MenuItem };

function App() {
  // Held in memory only — a refresh signs you out. Deliberately no session storage or
  // accounts; the token stands in for a real login. See NOTES.md.
  const [token, setToken] = useState<string | null>(null);

  if (token === null) {
    return (
      <div className="app">
        <header className="app-header">
          <h1>Menu Admin</h1>
        </header>
        <main>
          <TokenLoginForm
            onSubmit={async (candidate) => {
              // Probe with a read so a bad token errors here, on the sign-in form,
              // instead of after landing on a broken list view.
              await listMenuItems(candidate);
              setToken(candidate);
            }}
          />
        </main>
      </div>
    );
  }

  return <MenuManager token={token} onSignOut={() => setToken(null)} />;
}

function MenuManager({ token, onSignOut }: { token: string; onSignOut: () => void }) {
  const { items, loading, error, refresh, create, update, remove } = useMenuItems(token);
  const [view, setView] = useState<View>({ mode: "list" });

  return (
    <div className="app">
      <header className="app-header">
        <h1>Menu Admin</h1>
        <div className="header-actions">
          {view.mode === "list" && (
            <button type="button" onClick={() => setView({ mode: "create" })}>
              Add item
            </button>
          )}
          <button type="button" className="secondary" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </header>

      <main>
        {view.mode === "create" && (
          <MenuItemForm
            title="Add menu item"
            submitLabel="Create"
            onSubmit={async (input) => {
              await create(input);
              setView({ mode: "list" });
            }}
            onCancel={() => setView({ mode: "list" })}
          />
        )}

        {view.mode === "edit" && (
          <MenuItemForm
            title="Edit menu item"
            submitLabel="Save"
            initialValue={view.item}
            onSubmit={async (input) => {
              await update(view.item.id, input);
              setView({ mode: "list" });
            }}
            onCancel={() => setView({ mode: "list" })}
          />
        )}

        {view.mode === "list" && (
          <>
            {loading && items.length === 0 && !error && <p className="loading-state">Loading menu items…</p>}

            {error && (
              <div className="error-banner">
                <p>{error}</p>
                <button type="button" onClick={refresh}>
                  Retry
                </button>
              </div>
            )}

            {!error && !loading && (
              <MenuItemList
                items={items}
                onEdit={(item) => setView({ mode: "edit", item })}
                onDelete={remove}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
