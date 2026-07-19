import { mount } from "../src/index";

const container = document.getElementById("widget-container");
if (!container) {
  throw new Error("Missing #widget-container element.");
}

const instance = mount(container, {
  apiUrl: "http://localhost:4000",
  token: "dev-playground-fake-token",
  theme: "light",
});

const unmountButton = document.getElementById("unmount-button") as HTMLButtonElement | null;
unmountButton?.addEventListener("click", () => {
  instance.unmount();
  unmountButton.disabled = true;
  unmountButton.textContent = "Unmounted";
});
