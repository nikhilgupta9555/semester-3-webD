// Experiment 3: Create a basic HTTP server using http.createServer(),
// respond with "Hello World", and return headers + status code.

const http = require('http');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  console.log(`Incoming request: ${req.method} ${req.url}`);

  // Set HTTP status code and response headers
  res.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Powered-By': 'Node.js HTTP Module',
    'X-Experiment': 'Experiment 3',
  });

  // Send response body
  res.end('Hello World');
});

server.listen(PORT, () => {
  console.log(`HTTP Server running at http://localhost:${PORT}/`);
});
