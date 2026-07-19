import { Fragment, useState } from "react";
import type { MenuItem } from "../../types";

interface MenuItemListProps {
  items: MenuItem[];
  onEdit: (item: MenuItem) => void;
  onDelete: (id: number) => Promise<void>;
}

const currencyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function MenuItemList({ items, onEdit, onDelete }: MenuItemListProps) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<{ id: number; message: string } | null>(null);

  async function handleDelete(item: MenuItem) {
    if (!window.confirm(`Delete "${item.name}"? This can't be undone.`)) {
      return;
    }

    setDeletingId(item.id);
    setDeleteError(null);
    try {
      await onDelete(item.id);
    } catch (err) {
      setDeleteError({
        id: item.id,
        message: err instanceof Error ? err.message : "Failed to delete menu item.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  if (items.length === 0) {
    return <p className="empty-state">No menu items yet — add one to get started.</p>;
  }

  return (
    <table className="menu-item-list">
      <thead>
        <tr>
          <th>Name</th>
          <th>Price</th>
          <th>Description</th>
          <th aria-label="Actions" />
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <Fragment key={item.id}>
            <tr>
              <td>{item.name}</td>
              <td>{currencyFormatter.format(item.price)}</td>
              <td>{item.description}</td>
              <td className="row-actions">
                <button type="button" onClick={() => onEdit(item)} disabled={deletingId === item.id}>
                  Edit
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDelete(item)}
                  disabled={deletingId === item.id}
                >
                  {deletingId === item.id ? "Deleting…" : "Delete"}
                </button>
              </td>
            </tr>
            {deleteError?.id === item.id && (
              <tr>
                <td colSpan={4} className="form-error">
                  {deleteError.message}
                </td>
              </tr>
            )}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}
