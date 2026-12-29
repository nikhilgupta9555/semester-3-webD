const API_URL = '/api/books';

const booksTableBody = document.getElementById('booksTableBody');
const emptyState = document.getElementById('emptyState');
const resultsCount = document.getElementById('resultsCount');

const statTotal = document.getElementById('statTotal');
const statAvailable = document.getElementById('statAvailable');
const statBorrowed = document.getElementById('statBorrowed');
const statCategories = document.getElementById('statCategories');

const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const statusFilter = document.getElementById('statusFilter');

const addBookBtn = document.getElementById('addBookBtn');
const bookModal = document.getElementById('bookModal');
const modalTitle = document.getElementById('modalTitle');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const bookForm = document.getElementById('bookForm');
const formError = document.getElementById('formError');
const saveBookBtn = document.getElementById('saveBookBtn');

const bookIdInput = document.getElementById('bookId');
const bookTitleInput = document.getElementById('bookTitle');
const bookAuthorInput = document.getElementById('bookAuthor');
const bookIsbnInput = document.getElementById('bookIsbn');
const bookYearInput = document.getElementById('bookYear');
const bookCategoryInput = document.getElementById('bookCategory');
const bookStatusInput = document.getElementById('bookStatus');
const toastContainer = document.getElementById('toastContainer');

let allBooks = [];

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type === 'error' ? 'error' : ''}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateStatsAndCategories(books) {
  const total = books.length;
  const available = books.filter((b) => b.status === 'Available').length;
  const borrowed = books.filter((b) => b.status === 'Borrowed').length;
  const categories = [...new Set(books.map((b) => b.category))].sort();

  statTotal.textContent = total;
  statAvailable.textContent = available;
  statBorrowed.textContent = borrowed;
  statCategories.textContent = categories.length;

  const previousValue = categoryFilter.value;
  categoryFilter.innerHTML = '<option value="all">All Categories</option>';
  categories.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    categoryFilter.appendChild(option);
  });

  if (categories.includes(previousValue)) {
    categoryFilter.value = previousValue;
  }
}

function renderBooks(books) {
  resultsCount.textContent = `${books.length} ${books.length === 1 ? 'book' : 'books'}`;

  if (books.length === 0) {
    booksTableBody.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  booksTableBody.innerHTML = books
    .map(
      (book) => `
      <tr>
        <td>${book.id}</td>
        <td>
          <div class="book-title">${escapeHtml(book.title)}</div>
          <div class="book-author">${escapeHtml(book.author)}</div>
        </td>
        <td><span class="isbn-code">${escapeHtml(book.isbn || '—')}</span></td>
        <td><span class="category-tag">${escapeHtml(book.category)}</span></td>
        <td>${book.year}</td>
        <td>
          <span class="status-pill ${book.status === 'Available' ? 'status-available' : 'status-borrowed'}">
            ${escapeHtml(book.status)}
          </span>
        </td>
        <td>
          <div class="actions-cell">
            <button class="icon-btn edit" title="Edit book" aria-label="Edit ${escapeHtml(book.title)}" data-action="edit" data-id="${book.id}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </button>
            <button class="icon-btn delete" title="Delete book" aria-label="Delete ${escapeHtml(book.title)}" data-action="delete" data-id="${book.id}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                <path d="M10 11v6"></path>
                <path d="M14 11v6"></path>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `
    )
    .join('');
}

async function fetchBooks() {
  try {
    const res = await fetch(API_URL);
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.message || 'Failed to load books.');

    allBooks = payload.data;
    updateStatsAndCategories(allBooks);
    applyFilters();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const status = statusFilter.value;

  const filtered = allBooks.filter((book) => {
    const matchesQuery =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.isbn.toLowerCase().includes(query) ||
      book.category.toLowerCase().includes(query);
    const matchesCategory = category === 'all' || book.category === category;
    const matchesStatus = status === 'all' || book.status === status;
    return matchesQuery && matchesCategory && matchesStatus;
  });

  renderBooks(filtered);
}

function openModal(book = null) {
  formError.classList.add('hidden');
  formError.textContent = '';

  if (book) {
    modalTitle.textContent = 'Edit Book';
    saveBookBtn.textContent = 'Update Book';
    bookIdInput.value = book.id;
    bookTitleInput.value = book.title;
    bookAuthorInput.value = book.author;
    bookIsbnInput.value = book.isbn || '';
    bookYearInput.value = book.year;
    bookCategoryInput.value = book.category;
    bookStatusInput.value = book.status;
  } else {
    modalTitle.textContent = 'Add New Book';
    saveBookBtn.textContent = 'Save Book';
    bookForm.reset();
    bookIdInput.value = '';
    bookYearInput.value = new Date().getFullYear();
    bookStatusInput.value = 'Available';
  }

  bookModal.classList.remove('hidden');
  bookTitleInput.focus();
}

function closeModal() {
  bookModal.classList.add('hidden');
}

async function handleFormSubmit(event) {
  event.preventDefault();
  formError.classList.add('hidden');

  const id = bookIdInput.value;
  const payload = {
    title: bookTitleInput.value.trim(),
    author: bookAuthorInput.value.trim(),
    isbn: bookIsbnInput.value.trim(),
    year: Number(bookYearInput.value),
    category: bookCategoryInput.value.trim(),
    status: bookStatusInput.value,
  };

  if (!payload.title || !payload.author || !payload.category || !payload.year) {
    formError.textContent = 'Please fill in all required fields (*).';
    formError.classList.remove('hidden');
    return;
  }

  saveBookBtn.disabled = true;

  try {
    const res = await fetch(id ? `${API_URL}/${id}` : API_URL, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || 'Operation failed.');
    }

    closeModal();
    showToast(result.message);
    await fetchBooks();
  } catch (err) {
    formError.textContent = err.message;
    formError.classList.remove('hidden');
  } finally {
    saveBookBtn.disabled = false;
  }
}

async function handleDelete(id) {
  const book = allBooks.find((b) => b.id === id);
  if (!book) return;

  const confirmed = window.confirm(`Delete "${book.title}" by ${book.author}?`);
  if (!confirmed) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || 'Failed to delete book.');

    showToast(result.message);
    await fetchBooks();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Event Listeners
addBookBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);
bookModal.addEventListener('click', (e) => {
  if (e.target === bookModal) closeModal();
});
bookForm.addEventListener('submit', handleFormSubmit);

booksTableBody.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === 'edit') {
    const book = allBooks.find((b) => b.id === id);
    if (book) openModal(book);
  } else if (btn.dataset.action === 'delete') {
    handleDelete(id);
  }
});

searchInput.addEventListener('input', applyFilters);
categoryFilter.addEventListener('change', applyFilters);
statusFilter.addEventListener('change', applyFilters);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !bookModal.classList.contains('hidden')) {
    closeModal();
  }
});

// Initial load
fetchBooks();
