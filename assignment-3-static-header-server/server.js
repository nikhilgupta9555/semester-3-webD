const http = require('http');
const os = require('os');

const HOST = 'localhost';
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  // Parse pathname safely regardless of query string
  const requestUrl = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  const pathname = requestUrl.pathname;
  const method = req.method.toUpperCase();

  // Common custom header present on every response
  res.setHeader('X-Powered-By', 'Node.js Core HTTP Module');
  res.setHeader('X-Server-Name', 'Static-Header-Server/1.0');

  // Route 1: GET / -> Plain text greeting (200 OK)
  if (method === 'GET' && pathname === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
      'X-Custom-Route': 'home',
    });
    res.end(
      'Welcome to the Node.js Static File & Custom Header Server!\n' +
        'Available routes:\n' +
        '  GET /       - Plain text greeting (200)\n' +
        '  GET /about  - HTML page with custom headers (200)\n' +
        '  GET /info   - Server & request metadata in JSON (200)\n'
    );
    return;
  }

  // Route 2: GET /about -> Simple HTML page with custom headers (200 OK)
  if (method === 'GET' && pathname === '/about') {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>About - Node.js HTTP Server</title>
  <style>
    body {
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      max-width: 680px;
      margin: 60px auto;
      padding: 0 20px;
      line-height: 1.6;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 28px 32px;
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.05);
    }
    h1 { margin-top: 0; color: #1e3a8a; }
    code {
      background: #f1f5f9;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 0.92em;
    }
    a { color: #2563eb; text-decoration: none; font-weight: 600; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="card">
    <h1>About This Server</h1>
    <p>
      This page is served directly by Node.js's built-in <code>http.createServer()</code>
      module with no external frameworks.
    </p>
    <ul>
      <li><strong>Content-Type:</strong> <code>text/html; charset=utf-8</code></li>
      <li><strong>Cache-Control:</strong> <code>public, max-age=300</code></li>
      <li><strong>Custom Header:</strong> <code>X-Custom-Header: About-Page-Served</code></li>
    </ul>
    <p>Explore: <a href="/">Home (Text)</a> | <a href="/info">Server Info (JSON)</a></p>
  </div>
</body>
</html>`;

    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'X-Custom-Header': 'About-Page-Served',
      'X-Author': 'FSD Assignment 3',
    });
    res.end(html);
    return;
  }

  // Route 3: GET /info -> Server & request metadata in JSON (200 OK)
  if (method === 'GET' && pathname === '/info') {
    const metadata = {
      status: 'OK',
      timestamp: new Date().toISOString(),
      server: {
        nodeVersion: process.version,
        platform: os.platform(),
        architecture: os.arch(),
        uptimeSeconds: Number(process.uptime().toFixed(2)),
        port: Number(PORT),
      },
      request: {
        method,
        url: req.url,
        pathname,
        query: Object.fromEntries(requestUrl.searchParams.entries()),
        userAgent: req.headers['user-agent'] || 'Unknown',
        host: req.headers.host || `${HOST}:${PORT}`,
      },
    };

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Custom-Header': 'Server-Metadata-JSON',
    });
    res.end(JSON.stringify(metadata, null, 2));
    return;
  }

  // Route 4: ANY /* -> 404 Not Found with error message
  res.writeHead(404, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Custom-Header': 'Resource-Not-Found',
  });
  res.end(
    JSON.stringify(
      {
        error: '404 Not Found',
        message: `The requested route '${method} ${pathname}' does not exist on this server.`,
        availableRoutes: ['GET /', 'GET /about', 'GET /info'],
      },
      null,
      2
    )
  );
});

server.listen(PORT, () => {
  console.log(`Static File & Custom Header Server running at http://${HOST}:${PORT}`);
  console.log(`Listening on port: ${PORT}`);
});
