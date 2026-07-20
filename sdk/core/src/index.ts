import { createApiClient } from "./api";
import { createStore } from "./store";
import { render } from "./render";
import { styles } from "./styles";
import type { MenuSdkConfig, MenuSdkInstance } from "./types";

export type { MenuItem, MenuItemInput, MenuSdkConfig, MenuSdkInstance } from "./types";
export { ApiError } from "./api";

export function mount(container: HTMLElement, config: MenuSdkConfig): MenuSdkInstance {
  // A container that was mount()ed and unmount()ed before already hosts a shadow
  // tree — attachShadow() throws if called on it again. Reuse it instead of
  // re-attaching, so mount() is safe to call more than once on the same element
  // (this happens for real under React StrictMode's dev-mode double-invoke).
  const shadowRoot = container.shadowRoot ?? container.attachShadow({ mode: "open" });
  shadowRoot.innerHTML = "";

  const styleEl = document.createElement("style");
  styleEl.textContent = styles;
  shadowRoot.appendChild(styleEl);

  const wrapper = document.createElement("div");
  wrapper.className = "menu-sdk";
  wrapper.dataset.theme = config.theme ?? "light";
  shadowRoot.appendChild(wrapper);

  const api = createApiClient(config);
  const store = createStore(api);

  const unsubscribe = store.subscribe(() => render(wrapper, store)); // listener is the render function, so when state changes, render is called
  render(wrapper, store); // does the first render to show the component
  void store.refresh();

  // The menu can be edited elsewhere (another tab, another admin surface), so
  // refetch when this tab regains visibility — but only from the list view with
  // no delete in flight, so a background refetch never clobbers a form the user
  // is typing in or an operation mid-save.
  const onVisibilityChange = () => {
    if (document.visibilityState !== "visible") return;
    const state = store.getState();
    if (state.view.mode !== "list" || state.loading || state.deletingId !== null) return;
    void store.refreshInBackground();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  return {
    unmount() {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubscribe();
      shadowRoot.innerHTML = "";
    },
  };
}
