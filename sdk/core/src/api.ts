import type { MenuItem, MenuItemInput, MenuSdkConfig } from "./types";

export class ApiError extends Error {}

type ApiClientConfig = Pick<MenuSdkConfig, "apiUrl" | "token">;

export function createApiClient(config: ApiClientConfig) {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const url = new URL(path, config.apiUrl);

    let res: Response;
    try {
      res = await fetch(url, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.token}`,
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

  return {
    listMenuItems: (): Promise<MenuItem[]> => request<MenuItem[]>("/menu-items"),

    createMenuItem: (input: MenuItemInput): Promise<MenuItem> =>
      request<MenuItem>("/menu-items", {
        method: "POST",
        body: JSON.stringify(input),
      }),

    updateMenuItem: (id: number, input: MenuItemInput): Promise<MenuItem> =>
      request<MenuItem>(`/menu-items/${id}`, {
        method: "PUT",
        body: JSON.stringify(input),
      }),

    deleteMenuItem: (id: number): Promise<void> =>
      request<void>(`/menu-items/${id}`, { method: "DELETE" }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
