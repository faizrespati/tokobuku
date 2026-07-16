const express = require('express');
const router = express.Router();
const db = require('../database');

// GET semua item di keranjang
router.get('/', (req, res) => {
  db.all(`
    SELECT 
      cart.id as cart_id,
      cart.book_id,
      cart.quantity,
      cart.added_at,
      books.*
    FROM cart
    JOIN books ON cart.book_id = books.id
    ORDER BY cart.added_at DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// POST tambah ke cart
router.post('/', (req, res) => {
  const { book_id, quantity } = req.body;

  if (!book_id) {
    res.status(400).json({ error: 'book_id wajib diisi' });
    return;
  }

  // Cek stok
  db.get('SELECT stock FROM books WHERE id = ?', [book_id], (err, book) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!book) {
      res.status(404).json({ error: 'Buku tidak ditemukan' });
      return;
    }

    const qty = quantity || 1;
    if (book.stock < qty) {
      res.status(400).json({ error: 'Stok tidak mencukupi' });
      return;
    }

    // Cek apakah sudah di cart
    db.get('SELECT * FROM cart WHERE book_id = ?', [book_id], (err, existing) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }

      if (existing) {
        const newQty = existing.quantity + qty;
        db.run(
          'UPDATE cart SET quantity = ? WHERE book_id = ?',
          [newQty, book_id],
          function(err) {
            if (err) {
              res.status(500).json({ error: err.message });
              return;
            }
            res.json({ 
              message: 'Jumlah diperbarui',
              quantity: newQty
            });
          }
        );
      } else {
        db.run(
          'INSERT INTO cart (book_id, quantity) VALUES (?, ?)',
          [book_id, qty],
          function(err) {
            if (err) {
              res.status(500).json({ error: err.message });
              return;
            }
            res.status(201).json({ 
              message: 'Buku ditambahkan ke keranjang',
              cart_id: this.lastID
            });
          }
        );
      }
    });
  });
});

// PUT update quantity
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity < 1) {
    res.status(400).json({ error: 'Quantity minimal 1' });
    return;
  }

  db.run(
    'UPDATE cart SET quantity = ? WHERE id = ?',
    [quantity, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Item tidak ditemukan' });
        return;
      }
      res.json({ message: 'Quantity berhasil diupdate' });
    }
  );
});

// DELETE item dari cart
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM cart WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (this.changes === 0) {
      res.status(404).json({ error: 'Item tidak ditemukan' });
      return;
    }
    res.json({ message: 'Item dihapus dari keranjang' });
  });
});

// DELETE semua cart
router.delete('/', (req, res) => {
  db.run('DELETE FROM cart', function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Keranjang dikosongkan' });
  });
});

// GET summary cart
router.get('/summary', (req, res) => {
  db.get(`
    SELECT 
      COUNT(*) as total_items,
      SUM(quantity) as total_quantity,
      SUM(books.price * cart.quantity) as total_price
    FROM cart
    JOIN books ON cart.book_id = books.id
  `, (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      total_items: row.total_items || 0,
      total_quantity: row.total_quantity || 0,
      total_price: row.total_price || 0
    });
  });
});

module.exports = router;