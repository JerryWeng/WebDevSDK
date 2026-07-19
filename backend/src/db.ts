import path from "node:path";
import Database from "better-sqlite3";

const DB_PATH = path.join(__dirname, "..", "data.sqlite");

export const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    restaurant_id TEXT NOT NULL DEFAULT 'default-restaurant'
  )
`);
