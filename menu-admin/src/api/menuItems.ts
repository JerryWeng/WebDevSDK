import type { MenuItem, MenuItemInput } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {}

// Every call takes the caller's access token — entered at the sign-in screen, standing
// in for what a real login session would supply. The token alone identifies the
// restaurant; there is no separate restaurantId to keep in sync with it. See NOTES.md.
async function request<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    const url = new URL(path, API_URL);
    res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(body?.error ?? `Request failed with status ${res.status}.`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export function listMenuItems(token: string): Promise<MenuItem[]> {
  return request<MenuItem[]>(token, "/menu-items");
}

export function getMenuItem(token: string, id: number): Promise<MenuItem> {
  return request<MenuItem>(token, `/menu-items/${id}`);
}

export function createMenuItem(token: string, input: MenuItemInput): Promise<MenuItem> {
  return request<MenuItem>(token, "/menu-items", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateMenuItem(token: string, id: number, input: MenuItemInput): Promise<MenuItem> {
  return request<MenuItem>(token, `/menu-items/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteMenuItem(token: string, id: number): Promise<void> {
  return request<void>(token, `/menu-items/${id}`, { method: "DELETE" });
}
