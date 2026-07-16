// ===== KONFIGURASI =====
const API_URL = 'http://localhost:3000/api';

// ===== STATE =====
let cartCount = 0;

// ===== DOM REFS =====
const bookGrid = document.getElementById('bookGrid');
const cartSpan = document.getElementById('cartCount');
const searchInput = document.getElementById('searchInput');
const toastEl = document.getElementById('toast');
const toastText = document.getElementById('toastText');
const pills = document.querySelectorAll('.category-pill');

// ===== FETCH BUKU DARI API =====
async function fetchBooks(category = 'all', search = '') {
  try {
    let url = `${API_URL}/books`;
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (search && search.trim() !== '') params.append('search', search.trim());
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url);
    if (!response.ok) throw new Error('Gagal mengambil data buku');
    const books = await response.json();
    renderBooks(books);
  } catch (error) {
    console.error('Error:', error);
    bookGrid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:3rem 0; color:#b76e3e;">
        <i class="fas fa-exclamation-circle" style="font-size:2rem;"></i><br>
        Gagal memuat buku. Pastikan server backend berjalan di port 3000
      </div>
    `;
  }
}

// ===== RENDER BUKU =====
function renderBooks(books) {
  if (!books || books.length === 0) {
    bookGrid.innerHTML = `
      <div style="grid-column:1/-1; text-align:center; padding:3rem 0; color:#8f7a69;">
        🤷 Tidak ada buku yang cocok
      </div>
    `;
    return;
  }

  bookGrid.innerHTML = '';
  books.forEach(book => {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.dataset.id = book.id;

    const coverDiv = document.createElement('div');
    coverDiv.className = 'book-cover';
    coverDiv.innerHTML = `<span style="font-size: 3rem;">${book.emoji || '📖'}</span>`;

    const title = document.createElement('div');
    title.className = 'book-title';
    title.textContent = book.title;

    const author = document.createElement('div');
    author.className = 'book-author';
    author.textContent = book.author;

    const priceDiv = document.createElement('div');
    priceDiv.className = 'book-price';
    priceDiv.innerHTML = `Rp${book.price.toLocaleString('id-ID')}`;
    if (book.oldPrice) {
      const small = document.createElement('small');
      small.textContent = `Rp${book.oldPrice.toLocaleString('id-ID')}`;
      priceDiv.appendChild(small);
    }

    const btn = document.createElement('button');
    btn.className = 'btn-add';
    btn.innerHTML = '<i class="fas fa-plus"></i> Tambah';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(book.id, book.title);
    });

    card.appendChild(coverDiv);
    card.appendChild(title);
    card.appendChild(author);
    card.appendChild(priceDiv);
    card.appendChild(btn);
    bookGrid.appendChild(card);
  });
}

// ===== TAMBAH KE KERANJANG (via API) =====
async function addToCart(bookId, title) {
  try {
    const response = await fetch(`${API_URL}/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ book_id: bookId, quantity: 1 })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Gagal menambahkan ke keranjang');
    }

    const result = await response.json();
    cartCount += 1;
    cartSpan.textContent = cartCount;
    showToast(`📚 "${title}" ditambahkan ke keranjang`);
    
    // Update cart summary
    updateCartSummary();
  } catch (error) {
    console.error('Error:', error);
    showToast(`❌ ${error.message}`);
  }
}

// ===== UPDATE CART SUMMARY =====
async function updateCartSummary() {
  try {
    const response = await fetch(`${API_URL}/cart/summary`);
    if (!response.ok) throw new Error('Gagal mengambil data keranjang');
    const data = await response.json();
    cartCount = data.total_quantity || 0;
    cartSpan.textContent = cartCount;
  } catch (error) {
    console.error('Error updating cart:', error);
  }
}

// ===== TOAST =====
let toastTimeout;

function showToast(msg) {
  toastText.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2500);
}

// ===== FILTER =====
function applyFilters() {
  const query = searchInput.value;
  const activePill = document.querySelector('.category-pill.active');
  const category = activePill ? activePill.dataset.category : 'all';
  fetchBooks(category, query);
}

// ===== EVENT LISTENERS =====

// Search
searchInput.addEventListener('input', applyFilters);

// Category pills
pills.forEach(pill => {
  pill.addEventListener('click', function() {
    pills.forEach(p => p.classList.remove('active'));
    this.classList.add('active');
    applyFilters();
  });
});

// Cart display click
document.getElementById('cartDisplay').addEventListener('click', function() {
  showToast(`🛒 Total: ${cartCount} item di keranjang`);
});

// ===== INIT =====
// Load books dan cart summary saat halaman dimuat
fetchBooks();
updateCartSummary();

// Refresh setiap 30 detik (opsional)
setInterval(() => {
  updateCartSummary();
}, 30000);