(function () {
  // Same backend admin.html's embedded SDK writes to — this renders whatever is
  // currently in the database, so edits made through the SDK show up here too.
  // Not wired through the SDK itself: this is a plain read-only fetch, since the
  // public page has no editing UI (see CLAUDE.md, "no menu management built in").
  const API_URL = "http://localhost:4000";

  function formatPrice(price) {
    return Number.isInteger(price) ? `$${price}` : `$${price.toFixed(2)}`;
  }

  function renderMenuItems(items) {
    const list = document.querySelector(".menu-list");
    if (!list || !items.length) return;

    list.innerHTML = items
      .map(
        (item) => `
          <li class="menu-item">
            <div class="menu-item-heading">
              <h3>${item.name}</h3>
              <span class="price">${formatPrice(item.price)}</span>
            </div>
            <p>${item.description}</p>
          </li>
        `
      )
      .join("");
  }

  function loadMenu() {
    fetch(`${API_URL}/menu-items`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`${res.status}`))))
      .then(renderMenuItems)
      .catch((err) => {
        // Leave the current markup in place as a fallback — a stale/offline menu
        // beats a broken one on a public marketing page.
        console.warn("Could not load live menu, showing existing markup:", err);
      });
  }

  loadMenu();

  // The menu can change while this tab is in the background (edits via
  // admin.html or menu-admin), so refetch whenever the tab becomes visible.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") loadMenu();
  });
})();
