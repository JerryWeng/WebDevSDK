import { useState } from "react";
import type { FormEvent } from "react";
import type { MenuItem, MenuItemInput } from "../../types";

interface MenuItemFormProps {
  title: string;
  submitLabel: string;
  initialValue?: MenuItem;
  onSubmit: (input: MenuItemInput) => Promise<void>;
  onCancel: () => void;
}

export function MenuItemForm({ title, submitLabel, initialValue, onSubmit, onCancel }: MenuItemFormProps) {
  const [name, setName] = useState(initialValue?.name ?? "");
  const [price, setPrice] = useState(initialValue ? String(initialValue.price) : "");
  const [description, setDescription] = useState(initialValue?.description ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate(): string | null {
    if (name.trim().length === 0) {
      return "Name is required.";
    }
    const parsedPrice = Number(price);
    if (price.trim().length === 0 || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return "Price must be a non-negative number.";
    }
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ name: name.trim(), price: Number(price), description: description.trim() });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save menu item.");
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
  }

  return (
    <form className="menu-item-form" onSubmit={handleSubmit}>
      <h2>{title}</h2>

      {error && <p className="form-error">{error}</p>}

      <label>
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={submitting}
        />
      </label>

      <label>
        Price
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          disabled={submitting}
        />
      </label>

      <label>
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={submitting}
          rows={3}
        />
      </label>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
        <button type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
      </div>
    </form>
  );
}
