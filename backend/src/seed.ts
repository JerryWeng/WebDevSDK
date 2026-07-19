import { db } from "./db";

type SeedItem = { name: string; price: number; description: string };

const defaultRestaurantItems: SeedItem[] = [
  { name: "Smoked Brisket Plate", price: 19.0, description: "14-hour post oak smoked brisket, choice of two sides, pickles & white bread." },
  { name: "Pulled Pork Sandwich", price: 13.0, description: "Slow-smoked pork shoulder, house slaw, brioche bun, side of choice." },
  { name: "Burnt Ends", price: 16.0, description: "Caramelized brisket point, tossed in our smoked tomato glaze." },
  { name: "Smoked Half Chicken", price: 15.0, description: "Brined and smoked over oak, finished with a vinegar-pepper glaze." },
  { name: "Mac & Cheese", price: 6.0, description: "Cast-iron baked, smoked cheddar, toasted breadcrumb top." },
  { name: "Skillet Cornbread", price: 5.0, description: "Honey butter, served warm straight from the skillet." },
  { name: "Peach Cobbler", price: 7.0, description: "Warm, with a scoop of vanilla bean ice cream." },
  { name: "House-Made Lemonade", price: 4.0, description: "Fresh-squeezed, brewed sweet or unsweet." },
];

// Not a second themed restaurant — just enough fixture data to prove restaurant_id
// isolation actually works (see NOTES.md).
const secondRestaurantItems: SeedItem[] = [
  { name: "Garden Salad", price: 8.0, description: "Mixed greens, cherry tomatoes, house vinaigrette." },
  { name: "Grilled Cheese", price: 7.0, description: "Sharp cheddar on sourdough, griddled to order." },
  { name: "Tomato Soup", price: 6.0, description: "Roasted tomato, basil, cream." },
];

const insert = db.prepare(
  "INSERT INTO menu_items (name, price, description, restaurant_id) VALUES (@name, @price, @description, @restaurant_id)"
);

const insertMany = db.transaction((rows: Array<SeedItem & { restaurant_id: string }>) => {
  for (const row of rows) insert.run(row);
});

function seedRestaurant(restaurantId: string, items: SeedItem[]) {
  const existing = db
    .prepare("SELECT COUNT(*) AS count FROM menu_items WHERE restaurant_id = ?")
    .get(restaurantId) as { count: number };

  if (existing.count > 0) {
    console.log(`menu_items already has ${existing.count} row(s) for '${restaurantId}' — skipping.`);
    return;
  }

  insertMany(items.map((item) => ({ ...item, restaurant_id: restaurantId })));
  console.log(`Seeded ${items.length} menu items for '${restaurantId}'.`);
}

seedRestaurant("default-restaurant", defaultRestaurantItems);
seedRestaurant("second-restaurant", secondRestaurantItems);
