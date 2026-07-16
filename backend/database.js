const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Buat folder data
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const dbPath = path.join(dataDir, 'bookstore.db');
const db = new sqlite3.Database(dbPath);

// Inisialisasi tabel
db.serialize(() => {
  // Tabel books
  db.run(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      price INTEGER NOT NULL,
      oldPrice INTEGER,
      category TEXT NOT NULL,
      emoji TEXT,
      stock INTEGER DEFAULT 10,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabel cart
  db.run(`
    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL,
      quantity INTEGER DEFAULT 1,
      added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
    )
  `);

  // Seed data
  db.get("SELECT COUNT(*) as count FROM books", (err, row) => {
    if (err) {
      console.error('Error:', err);
      return;
    }
    
    if (row.count === 0) {
      const seedBooks = [
        { title: "Laut Bercerita", author: "Leila S. Chudori", price: 89000, oldPrice: 105000, category: "Fiksi", emoji: "🌊" },
        { title: "Sapiens", author: "Yuval N. Harari", price: 135000, oldPrice: 155000, category: "Sains", emoji: "🧠" },
        { title: "Atomic Habits", author: "James Clear", price: 112000, oldPrice: null, category: "Bisnis", emoji: "⚡" },
        { title: "Bumi Manusia", author: "Pramoedya A. Toer", price: 98000, oldPrice: 118000, category: "Fiksi", emoji: "🌏" },
        { title: "Filosofi Teras", author: "Henry Manampiring", price: 76000, oldPrice: 85000, category: "Best seller", emoji: "🧘" },
        { title: "Laskar Pelangi", author: "Andrea Hirata", price: 92000, oldPrice: null, category: "Fiksi", emoji: "🏝️" },
        { title: "Komet", author: "Tere Liye", price: 88000, oldPrice: 99000, category: "Fiksi", emoji: "☄️" },
        { title: "The Psychology of Money", author: "Morgan Housel", price: 124000, oldPrice: 142000, category: "Bisnis", emoji: "💰" },
        { title: "Dunia Sophie", author: "Jostein Gaarder", price: 150000, oldPrice: null, category: "Sains", emoji: "🌌" },
        { title: "Si Anak Pemberani", author: "Tere Liye", price: 79000, oldPrice: null, category: "Anak", emoji: "🦁" },
        { title: "Belajar Gitar", author: "Andi R.", price: 65000, oldPrice: 75000, category: "Best seller", emoji: "🎸" },
        { title: "Kecerdasan Emosional", author: "Daniel Goleman", price: 145000, oldPrice: 165000, category: "Bisnis", emoji: "❤️" },
      ];

      const stmt = db.prepare(`
        INSERT INTO books (title, author, price, oldPrice, category, emoji)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      seedBooks.forEach(book => {
        stmt.run(book.title, book.author, book.price, book.oldPrice, book.category, book.emoji);
      });

      stmt.finalize();
      console.log('✅ Seed data inserted!');
    }
  });
});

module.exports = db;