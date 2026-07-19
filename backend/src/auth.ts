// Flat token -> restaurant map. Deliberately not a real auth system — see NOTES.md.
export const TOKEN_TO_RESTAURANT: Record<string, string> = {
  "ember-and-oak-demo-token": "default-restaurant",
  "second-restaurant-demo-token": "second-restaurant",
};

export function resolveRestaurantFromAuth(
  header: string | undefined
): { valid: true; restaurantId: string } | { valid: false; error: string } {
  if (!header || !header.startsWith("Bearer ")) {
    return { valid: false, error: "Missing or malformed Authorization header. Expected `Bearer <token>`." };
  }

  const token = header.slice("Bearer ".length).trim();
  const restaurantId = TOKEN_TO_RESTAURANT[token];
  if (!restaurantId) {
    return { valid: false, error: "Invalid token." };
  }

  return { valid: true, restaurantId };
}

export function resolveRestaurantId(value: unknown): string {
  return typeof value === "string" && value.length > 0 ? value : "default-restaurant";
}

// Reads are publicly accessible when unauthenticated (e.g. a restaurant's own public
// menu page), scoped by the `restaurantId` query param. But if a token IS supplied, it
// must win over the query param — otherwise a valid token for one restaurant could read
// another restaurant's menu just by changing the query string, even though writes
// already correctly ignore that param in favor of the token. See CLAUDE.md.
export function resolveReadRestaurantId(
  header: string | undefined,
  queryValue: unknown
): { valid: true; restaurantId: string } | { valid: false; error: string } {
  if (header) {
    return resolveRestaurantFromAuth(header);
  }
  return { valid: true, restaurantId: resolveRestaurantId(queryValue) };
}
