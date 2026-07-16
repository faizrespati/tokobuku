const express = require('express');
const router = express.Router();
const db = require('../database');

// GET semua buku
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let query = 'SELECT * FROM books WHERE 1=1';
  const params = [];

  if (category && category !== 'all') {
    query += ' AND category = ?';
    params.push(category);
  }

  if (search && search.trim() !== '') {
    query += ' AND (title LIKE ? OR author LIKE ? OR category LIKE ?)';
    const searchTerm = `%${search.trim()}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  query += ' ORDER BY id';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// GET buku by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM books WHERE id = ?', [id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Buku tidak ditemukan' });
      return;
    }
    res.json(row);
  });
});

// POST tambah buku
router.post('/', (req, res) => {
  const { title, author, price, oldPrice, category, emoji, stock } = req.body;
  
  if (!title || !author || !price || !category) {
    res.status(400).json({ error: 'Title, author, price, dan category wajib diisi' });
    return;
  }

  db.run(
    `INSERT INTO books (title, author, price, oldPrice, category, emoji, stock) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [title, author, price, oldPrice || null, category, emoji || '📖', stock || 10],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.status(201).json({ 
        id: this.lastID,
        message: 'Buku berhasil ditambahkan'
      });
    }
  );
});

// PUT update buku
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, author, price, oldPrice, category, emoji, stock } = req.body;

  db.run(
    `UPDATE books 
     SET title = ?, author = ?, price = ?, oldPrice = ?, category = ?, emoji = ?, stock = ?
     WHERE id = ?`,
    [title, author, price, oldPrice || null, category, emoji || '📖', stock || 10, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Buku tidak ditemukan' });
        return;
      }
      res.json({ message: 'Buku berhasil diupdate' });
    }
  );
});

// DELETE buku
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM books WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Buku tidak ditemukan' });
      return;
    }
    res.json({ message: 'Buku berhasil dihapus' });
  });
});

module.exports = router;