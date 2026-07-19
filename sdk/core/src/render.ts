import type { Store } from "./store";
import { renderList } from "./views/list";
import { renderForm } from "./views/form";

export function render(root: HTMLElement, store: Store): void {
  const state = store.getState();
  if (state.view.mode === "list") {
    renderList(root, store);
  } else {
    renderForm(root, store);
  }
}
