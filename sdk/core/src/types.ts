export interface MenuItem {
  id: number;
  name: string;
  price: number;
  description: string;
}

export type MenuItemInput = Pick<MenuItem, "name" | "price" | "description">;

export interface MenuSdkConfig {
  /** Base URL of the menu-items REST API, e.g. "http://localhost:4000". */
  apiUrl: string;
  /** Scoped credential proving the host is allowed to manage a specific restaurant's menu — the token alone identifies which restaurant. Never hardcode this in the SDK — the host supplies it. */
  token: string;
  theme?: "light" | "dark" | "red" | "pink";
}

export interface MenuSdkInstance {
  unmount(): void;
}
