const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory books store with sample records
let books = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '978-0132350884',
    category: 'Programming',
    year: 2008,
    status: 'Available',
  },
  {
    id: 2,
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    isbn: '978-1449373320',
    category: 'Systems',
    year: 2017,
    status: 'Borrowed',
  },
  {
    id: 3,
    title: 'Eloquent JavaScript',
    author: 'Marijn Haverbeke',
    isbn: '978-1593279509',
    category: 'Programming',
    year: 2018,
    status: 'Available',
  },
  {
    id: 4,
    title: 'Atomic Habits',
    author: 'James Clear',
    isbn: '978-0735211292',
    category: 'Non-Fiction',
    year: 2018,
    status: 'Available',
  },
  {
    id: 5,
    title: 'The Pragmatic Programmer',
    author: 'David Thomas & Andrew Hunt',
    isbn: '978-0135957059',
    category: 'Programming',
    year: 2019,
    status: 'Borrowed',
  },
];

let nextId = 6;
const ALLOWED_STATUSES = ['Available', 'Borrowed'];

function validateBookPayload(body, isUpdate = false) {
  const { title, author, isbn, category, year, status } = body || {};
  const errors = [];

  if (!isUpdate || title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      errors.push('Book title is required and must be a non-empty string.');
    }
  }

  if (!isUpdate || author !== undefined) {
    if (typeof author !== 'string' || !author.trim()) {
      errors.push('Author name is required and must be a non-empty string.');
    }
  }

  if (isbn !== undefined && typeof isbn !== 'string') {
    errors.push('ISBN must be a string.');
  }

  if (!isUpdate || category !== undefined) {
    if (typeof category !== 'string' || !category.trim()) {
      errors.push('Category is required and must be a non-empty string.');
    }
  }

  if (!isUpdate || year !== undefined) {
    const numYear = Number(year);
    if (!Number.isInteger(numYear) || numYear < 1000 || numYear > new Date().getFullYear() + 1) {
      errors.push(`Publication year must be a valid integer between 1000 and ${new Date().getFullYear() + 1}.`);
    }
  }

  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
  }

  return errors;
}

// GET /api/books - Display all books (supports optional ?q= search)
app.get('/api/books', (req, res) => {
  const query = (req.query.q || '').toString().trim().toLowerCase();
  const category = (req.query.category || '').toString().trim().toLowerCase();
  const status = (req.query.status || '').toString().trim().toLowerCase();

  let results = books;

  if (query) {
    results = results.filter(
      (book) =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.isbn.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query)
    );
  }

  if (category && category !== 'all') {
    results = results.filter((book) => book.category.toLowerCase() === category);
  }

  if (status && status !== 'all') {
    results = results.filter((book) => book.status.toLowerCase() === status);
  }

  res.status(200).json({
    success: true,
    count: results.length,
    total: books.length,
    data: results,
  });
});

// GET /api/books/:id - Get single book
app.get('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find((b) => b.id === id);

  if (!book) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found.`,
    });
  }

  res.status(200).json({
    success: true,
    data: book,
  });
});

// POST /api/books - Add a new book
app.post('/api/books', (req, res) => {
  const errors = validateBookPayload(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  const { title, author, isbn = '', category, year, status = 'Available' } = req.body;

  const newBook = {
    id: nextId++,
    title: title.trim(),
    author: author.trim(),
    isbn: isbn.trim(),
    category: category.trim(),
    year: Number(year),
    status,
  };

  books.unshift(newBook);

  res.status(201).json({
    success: true,
    message: `"${newBook.title}" added to the library.`,
    data: newBook,
  });
});

// PUT /api/books/:id - Update book details
app.put('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found.`,
    });
  }

  const errors = validateBookPayload(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  const existing = books[index];
  const { title, author, isbn, category, year, status } = req.body;

  const updated = {
    ...existing,
    ...(title !== undefined ? { title: title.trim() } : {}),
    ...(author !== undefined ? { author: author.trim() } : {}),
    ...(isbn !== undefined ? { isbn: isbn.trim() } : {}),
    ...(category !== undefined ? { category: category.trim() } : {}),
    ...(year !== undefined ? { year: Number(year) } : {}),
    ...(status !== undefined ? { status } : {}),
  };

  books[index] = updated;

  res.status(200).json({
    success: true,
    message: `"${updated.title}" updated successfully.`,
    data: updated,
  });
});

// DELETE /api/books/:id - Delete a book
app.delete('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = books.findIndex((b) => b.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Book with ID ${req.params.id} not found.`,
    });
  }

  const [removed] = books.splice(index, 1);

  res.status(200).json({
    success: true,
    message: `"${removed.title}" removed from the library.`,
    data: removed,
  });
});

// Handle malformed JSON bodies
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }
  next(err);
});

app.listen(PORT, () => {
  console.log(`Library Management System running at http://localhost:${PORT}`);
});
