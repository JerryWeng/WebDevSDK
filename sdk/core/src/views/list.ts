import type { MenuItem } from "../types";
import type { State, Store } from "../store";

const currencyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function renderList(root: HTMLElement, store: Store): void {
  const state = store.getState();
  root.innerHTML = "";

  const wrap = document.createElement("div");
  wrap.className = "menu-sdk-list";

  const header = document.createElement("div");
  header.className = "list-header";

  const heading = document.createElement("h2");
  heading.textContent = "Menu Items";

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "primary";
  addButton.textContent = "Add item";
  addButton.disabled = state.loading;
  addButton.addEventListener("click", () => store.showCreate());

  header.append(heading, addButton);
  wrap.appendChild(header);

  if (state.error) {
    const banner = document.createElement("div");
    banner.className = "banner banner-error";

    const message = document.createElement("span");
    message.textContent = state.error;

    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Retry";
    retry.addEventListener("click", () => store.refresh());

    banner.append(message, retry);
    wrap.appendChild(banner);
  }

  if (state.loading) {
    const loading = document.createElement("p");
    loading.className = "status";
    loading.textContent = "Loading menu…";
    wrap.appendChild(loading);
    root.appendChild(wrap);
    return;
  }

  if (state.items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No menu items yet — add one to get started.";
    wrap.appendChild(empty);
    root.appendChild(wrap);
    return;
  }

  const table = document.createElement("table");
  table.className = "menu-item-list";

  const thead = document.createElement("thead");
  thead.innerHTML = `
    <tr>
      <th>Name</th>
      <th>Price</th>
      <th>Description</th>
      <th aria-label="Actions"></th>
    </tr>
  `;
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (const item of state.items) {
    appendItemRows(tbody, item, store, state);
  }
  table.appendChild(tbody);

  wrap.appendChild(table);
  root.appendChild(wrap);
}

function appendItemRows(
  tbody: HTMLTableSectionElement,
  item: MenuItem,
  store: Store,
  state: State
): void {
  const isDeleting = state.deletingId === item.id;

  const row = document.createElement("tr");

  const nameCell = document.createElement("td");
  nameCell.textContent = item.name;

  const priceCell = document.createElement("td");
  priceCell.textContent = currencyFormatter.format(item.price);

  const descCell = document.createElement("td");
  descCell.textContent = item.description;

  const actionsCell = document.createElement("td");
  actionsCell.className = "row-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit";
  editButton.disabled = isDeleting;
  editButton.addEventListener("click", () => store.showEdit(item));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "danger";
  deleteButton.textContent = isDeleting ? "Deleting…" : "Delete";
  deleteButton.disabled = isDeleting;
  deleteButton.addEventListener("click", () => {
    if (!window.confirm(`Delete "${item.name}"? This can't be undone.`)) {
      return;
    }
    store.remove(item.id);
  });

  actionsCell.append(editButton, deleteButton);
  row.append(nameCell, priceCell, descCell, actionsCell);
  tbody.appendChild(row);

  if (state.deleteError?.id === item.id) {
    const errorRow = document.createElement("tr");
    const errorCell = document.createElement("td");
    errorCell.colSpan = 4;
    errorCell.className = "form-error";
    errorCell.textContent = state.deleteError.message;
    errorRow.appendChild(errorCell);
    tbody.appendChild(errorRow);
  }
}
