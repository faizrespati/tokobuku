const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const booksRouter = require('./routes/books');
const cartRouter = require('./routes/cart');

app.use('/api/books', booksRouter);
app.use('/api/cart', cartRouter);

// Root
app.get('/', (req, res) => {
  res.json({
    name: 'Toko Buku API',
    version: '1.0.0',
    endpoints: {
      books: '/api/books',
      cart: '/api/cart',
      cart_summary: '/api/cart/summary'
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`📚 Books API: http://localhost:${PORT}/api/books`);
  console.log(`🛒 Cart API: http://localhost:${PORT}/api/cart`);
});