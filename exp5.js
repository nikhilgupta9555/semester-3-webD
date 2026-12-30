// Experiment 5: Create routes that handle GET, POST, PUT, DELETE in Node.js

const http = require('http');

const PORT = process.env.PORT || 5000;

// In-memory data store
let items = [
  { id: 1, name: 'Notebook', price: 50 },
  { id: 2, name: 'Pen', price: 10 },
];
let nextId = 3;

// Helper to send JSON responses
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

// Helper to parse JSON request bodies
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method;

  // Root overview route
  if (pathname === '/' && method === 'GET') {
    return sendJSON(res, 200, {
      message: 'Node.js CRUD API (GET, POST, PUT, DELETE)',
      routes: [
        'GET    /items',
        'GET    /items/:id',
        'POST   /items       { name, price }',
        'PUT    /items/:id   { name?, price? }',
        'DELETE /items/:id',
      ],
    });
  }

  // GET /items -> Read all items
  if (pathname === '/items' && method === 'GET') {
    return sendJSON(res, 200, items);
  }

  // POST /items -> Create a new item
  if (pathname === '/items' && method === 'POST') {
    try {
      const data = await parseBody(req);
      if (!data.name) {
        return sendJSON(res, 400, { error: 'Field "name" is required' });
      }
      const newItem = {
        id: nextId++,
        name: data.name,
        price: data.price ?? 0,
      };
      items.push(newItem);
      return sendJSON(res, 201, { message: 'Item created', item: newItem });
    } catch (err) {
      return sendJSON(res, 400, { error: err.message });
    }
  }

  // Match /items/:id
  const match = pathname.match(/^\/items\/(\d+)$/);
  if (match) {
    const id = Number(match[1]);
    const index = items.findIndex((item) => item.id === id);

    // GET /items/:id -> Read single item
    if (method === 'GET') {
      if (index === -1) return sendJSON(res, 404, { error: 'Item not found' });
      return sendJSON(res, 200, items[index]);
    }

    // PUT /items/:id -> Update an item
    if (method === 'PUT') {
      if (index === -1) return sendJSON(res, 404, { error: 'Item not found' });
      try {
        const data = await parseBody(req);
        items[index] = {
          ...items[index],
          ...(data.name !== undefined && { name: data.name }),
          ...(data.price !== undefined && { price: data.price }),
        };
        return sendJSON(res, 200, { message: 'Item updated', item: items[index] });
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }
    }

    // DELETE /items/:id -> Delete an item
    if (method === 'DELETE') {
      if (index === -1) return sendJSON(res, 404, { error: 'Item not found' });
      const [deleted] = items.splice(index, 1);
      return sendJSON(res, 200, { message: 'Item deleted', item: deleted });
    }
  }

  // Fallback 404
  return sendJSON(res, 404, { error: `Route not found: ${method} ${pathname}` });
});

server.listen(PORT, () => {
  console.log(`REST API server running at http://localhost:${PORT}/`);
});
