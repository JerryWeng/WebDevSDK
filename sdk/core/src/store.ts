import type { MenuItem, MenuItemInput } from "./types";
import type { ApiClient } from "./api";

export type View = { mode: "list" } | { mode: "create" } | { mode: "edit"; item: MenuItem };

export interface State {
  items: MenuItem[];
  loading: boolean;
  error: string | null;
  view: View;
  saving: boolean;
  formError: string | null;
  deletingId: number | null;
  deleteError: { id: number; message: string } | null;
}

type Listener = (state: State) => void;

function messageFor(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

export function createStore(api: ApiClient) {
  let state: State = {
    items: [],
    loading: true,
    error: null,
    view: { mode: "list" },
    saving: false,
    formError: null,
    deletingId: null,
    deleteError: null,
  };

  const listeners = new Set<Listener>();

  function setState(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener(state));
  }

  function getState(): State {
    return state;
  }

  function subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  async function refresh() {
    setState({ loading: true, error: null });
    try {
      const items = await api.listMenuItems();
      setState({ items, loading: false });
    } catch (err) {
      setState({ loading: false, error: messageFor(err, "Failed to load menu items.") });
    }
  }

  // Refetch without flipping `loading`, for refreshes that happen over an
  // already-rendered list (e.g. the tab regaining visibility) — the loading
  // state would replace the table with "Loading menu…" for a frame. Failures
  // keep the current items silently: briefly-stale data beats an error banner
  // the user didn't do anything to cause.
  async function refreshInBackground() {
    try {
      const items = await api.listMenuItems();
      setState({ items });
    } catch {
      // keep whatever is currently rendered
    }
  }

  function showList() {
    setState({ view: { mode: "list" }, formError: null });
  }

  function showCreate() {
    setState({ view: { mode: "create" }, formError: null });
  }

  function showEdit(item: MenuItem) {
    setState({ view: { mode: "edit", item }, formError: null });
  }

  async function create(input: MenuItemInput) {
    setState({ saving: true, formError: null });
    try {
      const created = await api.createMenuItem(input);
      setState({ items: [...state.items, created], saving: false, view: { mode: "list" } });
    } catch (err) {
      setState({ saving: false, formError: messageFor(err, "Failed to save menu item.") });
    }
  }

  async function update(id: number, input: MenuItemInput) {
    setState({ saving: true, formError: null });
    try {
      const updated = await api.updateMenuItem(id, input);
      setState({
        items: state.items.map((item) => (item.id === id ? updated : item)),
        saving: false,
        view: { mode: "list" },
      });
    } catch (err) {
      setState({ saving: false, formError: messageFor(err, "Failed to save menu item.") });
    }
  }

  async function remove(id: number) {
    setState({ deletingId: id, deleteError: null });
    try {
      await api.deleteMenuItem(id);
      setState({ items: state.items.filter((item) => item.id !== id), deletingId: null });
    } catch (err) {
      setState({
        deletingId: null,
        deleteError: { id, message: messageFor(err, "Failed to delete menu item.") },
      });
    }
  }

  return {
    getState,
    subscribe,
    refresh,
    refreshInBackground,
    showList,
    showCreate,
    showEdit,
    create,
    update,
    remove,
  };
}

export type Store = ReturnType<typeof createStore>;
