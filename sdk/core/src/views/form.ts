import type { MenuItem, MenuItemInput } from "../types";
import type { Store } from "../store";

export function renderForm(root: HTMLElement, store: Store): void {
  const state = store.getState();
  const view = state.view;
  if (view.mode === "list") {
    return;
  }

  const isEdit = view.mode === "edit";
  const initial: MenuItem | undefined = isEdit ? view.item : undefined;

  root.innerHTML = "";

  const form = document.createElement("form");
  form.className = "menu-item-form";

  const heading = document.createElement("h2");
  heading.textContent = isEdit ? "Edit menu item" : "Add menu item";
  form.appendChild(heading);

  if (state.formError) {
    const serverError = document.createElement("p");
    serverError.className = "form-error";
    serverError.textContent = state.formError;
    form.appendChild(serverError);
  }

  const nameLabel = document.createElement("label");
  nameLabel.append("Name");
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.value = initial?.name ?? "";
  nameInput.disabled = state.saving;
  nameLabel.appendChild(nameInput);
  form.appendChild(nameLabel);

  const priceLabel = document.createElement("label");
  priceLabel.append("Price");
  const priceInput = document.createElement("input");
  priceInput.type = "number";
  priceInput.step = "0.01";
  priceInput.min = "0";
  priceInput.value = initial ? String(initial.price) : "";
  priceInput.disabled = state.saving;
  priceLabel.appendChild(priceInput);
  form.appendChild(priceLabel);

  const descriptionLabel = document.createElement("label");
  descriptionLabel.append("Description");
  const descriptionInput = document.createElement("textarea");
  descriptionInput.rows = 3;
  descriptionInput.value = initial?.description ?? "";
  descriptionInput.disabled = state.saving;
  descriptionLabel.appendChild(descriptionInput);
  form.appendChild(descriptionLabel);

  const clientError = document.createElement("p");
  clientError.className = "form-error";
  clientError.style.display = "none";
  form.appendChild(clientError);

  const actions = document.createElement("div");
  actions.className = "form-actions";

  const submitButton = document.createElement("button");
  submitButton.type = "submit";
  submitButton.className = "primary";
  submitButton.disabled = state.saving;
  submitButton.textContent = state.saving ? "Saving…" : isEdit ? "Save changes" : "Add item";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.disabled = state.saving;
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click", () => store.showList());

  actions.append(submitButton, cancelButton);
  form.appendChild(actions);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const validationError = validate(nameInput.value, priceInput.value);
    if (validationError) {
      clientError.textContent = validationError;
      clientError.style.display = "";
      return;
    }
    clientError.style.display = "none";

    const input: MenuItemInput = {
      name: nameInput.value.trim(),
      price: Number(priceInput.value),
      description: descriptionInput.value.trim(),
    };

    if (isEdit) {
      void store.update(view.item.id, input);
    } else {
      void store.create(input);
    }
  });

  root.appendChild(form);
}

function validate(name: string, price: string): string | null {
  if (name.trim().length === 0) {
    return "Name is required.";
  }
  const parsedPrice = Number(price);
  if (price.trim().length === 0 || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
    return "Price must be a non-negative number.";
  }
  return null;
}
