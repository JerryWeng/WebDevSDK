export interface MenuItem {
  id: number;
  name: string;
  price: number;
  description: string;
}

export type MenuItemInput = Pick<MenuItem, "name" | "price" | "description">;
