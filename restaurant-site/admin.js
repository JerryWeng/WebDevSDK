import { mount } from "./vendor/menu-sdk-core.js"; // import the mount function from the sdk core

// Stand-in for whatever the host's own authenticated session would provide in a real
// deployment — sdk/core takes this as config and hardcodes nothing itself.
mount(document.getElementById("menu-widget"), {
  apiUrl: "http://localhost:4000", // the restaurants URL
  token: "ember-and-oak-demo-token", // the restaurants token — alone identifies which restaurant's menu to load and modify
  theme: "light", // theme can be light or dark
});
