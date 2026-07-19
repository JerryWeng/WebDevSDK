import type { MenuItemInput } from "./types";

export function validateMenuItemInput(body: unknown): { valid: true; data: MenuItemInput } | { valid: false; error: string } {
  if (typeof body !== "object" || body === null) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const { name, price, description } = body as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length === 0) {
    return { valid: false, error: "`name` is required and must be a non-empty string." };
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return { valid: false, error: "`price` is required and must be a non-negative number." };
  }

  if (description !== undefined && typeof description !== "string") {
    return { valid: false, error: "`description` must be a string." };
  }

  return {
    valid: true,
    data: { name: name.trim(), price, description: description ?? "" },
  };
}
