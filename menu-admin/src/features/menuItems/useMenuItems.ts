import { useCallback, useEffect, useState } from "react";
import {
  createMenuItem,
  deleteMenuItem,
  listMenuItems,
  updateMenuItem,
} from "../../api/menuItems";
import type { MenuItem, MenuItemInput } from "../../types";

export function useMenuItems(token: string) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listMenuItems(token));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load menu items.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(
    async (input: MenuItemInput) => {
      const created = await createMenuItem(token, input);
      setItems((prev) => [...prev, created]);
    },
    [token]
  );

  const update = useCallback(
    async (id: number, input: MenuItemInput) => {
      const updated = await updateMenuItem(token, id, input);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
    },
    [token]
  );

  const remove = useCallback(
    async (id: number) => {
      await deleteMenuItem(token, id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    [token]
  );

  return { items, loading, error, refresh, create, update, remove };
}
