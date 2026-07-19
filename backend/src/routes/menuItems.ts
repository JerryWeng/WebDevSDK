import { Router } from "express";
import { db } from "../db";
import { validateMenuItemInput } from "../validation";
import { resolveReadRestaurantId, resolveRestaurantFromAuth } from "../auth";
import type { MenuItem } from "../types";

export const menuItemsRouter = Router();

menuItemsRouter.get("/", (req, res) => {
  const resolved = resolveReadRestaurantId(req.headers.authorization, req.query.restaurantId);
  if (!resolved.valid) {
    return res.status(401).json({ error: resolved.error });
  }

  const items = db
    .prepare("SELECT id, name, price, description FROM menu_items WHERE restaurant_id = ? ORDER BY id")
    .all(resolved.restaurantId) as MenuItem[];
  res.json(items);
});

menuItemsRouter.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "`id` must be an integer." });
  }

  const resolved = resolveReadRestaurantId(req.headers.authorization, req.query.restaurantId);
  if (!resolved.valid) {
    return res.status(401).json({ error: resolved.error });
  }

  const item = db
    .prepare("SELECT id, name, price, description FROM menu_items WHERE id = ? AND restaurant_id = ?")
    .get(id, resolved.restaurantId) as MenuItem | undefined;
  if (!item) {
    return res.status(404).json({ error: `Menu item ${id} not found.` });
  }

  res.json(item);
});

menuItemsRouter.post("/", (req, res) => {
  const auth = resolveRestaurantFromAuth(req.headers.authorization);
  if (!auth.valid) {
    return res.status(401).json({ error: auth.error });
  }

  const result = validateMenuItemInput(req.body);
  if (!result.valid) {
    return res.status(400).json({ error: result.error });
  }

  const { name, price, description } = result.data;
  const info = db
    .prepare("INSERT INTO menu_items (name, price, description, restaurant_id) VALUES (?, ?, ?, ?)")
    .run(name, price, description, auth.restaurantId);

  const item = db
    .prepare("SELECT id, name, price, description FROM menu_items WHERE id = ?")
    .get(info.lastInsertRowid) as MenuItem;
  res.status(201).json(item);
});

menuItemsRouter.put("/:id", (req, res) => {
  const auth = resolveRestaurantFromAuth(req.headers.authorization);
  if (!auth.valid) {
    return res.status(401).json({ error: auth.error });
  }

  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "`id` must be an integer." });
  }

  const existing = db
    .prepare("SELECT * FROM menu_items WHERE id = ? AND restaurant_id = ?")
    .get(id, auth.restaurantId);
  if (!existing) {
    return res.status(404).json({ error: `Menu item ${id} not found.` });
  }

  const result = validateMenuItemInput(req.body);
  if (!result.valid) {
    return res.status(400).json({ error: result.error });
  }

  const { name, price, description } = result.data;
  db.prepare("UPDATE menu_items SET name = ?, price = ?, description = ? WHERE id = ? AND restaurant_id = ?").run(
    name,
    price,
    description,
    id,
    auth.restaurantId
  );

  const item = db
    .prepare("SELECT id, name, price, description FROM menu_items WHERE id = ?")
    .get(id) as MenuItem;
  res.json(item);
});

menuItemsRouter.delete("/:id", (req, res) => {
  const auth = resolveRestaurantFromAuth(req.headers.authorization);
  if (!auth.valid) {
    return res.status(401).json({ error: auth.error });
  }

  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: "`id` must be an integer." });
  }

  const info = db
    .prepare("DELETE FROM menu_items WHERE id = ? AND restaurant_id = ?")
    .run(id, auth.restaurantId);
  if (info.changes === 0) {
    return res.status(404).json({ error: `Menu item ${id} not found.` });
  }

  res.status(204).send();
});
