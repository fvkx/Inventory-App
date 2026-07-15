import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

export const db = Platform.OS !== 'web' ? SQLite.openDatabaseSync('inventory.db') : null;

// Initialize database
if (db) {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL
    );
  `);
}

export interface Item {
  id: number;
  name: string;
  price: number;
}

export const getItems = (): Item[] => {
  if (!db) return [];
  return db.getAllSync<Item>('SELECT * FROM items');
};

export const addItem = (name: string, price: number) => {
  if (!db) return;
  db.runSync('INSERT INTO items (name, price) VALUES (?, ?)', [name, price]);
};

export const deleteItem = (id: number) => {
  if (!db) return;
  db.runSync('DELETE FROM items WHERE id = ?', [id]);
};
