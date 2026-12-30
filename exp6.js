// Experiment 6: Create a simple Express.js server that serves separate
// HTML files for /, /about, and /contact using the fs module.

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3006;

// Helper function to read and send an HTML file using the fs module
function serveHtml(res, fileName) {
  const filePath = path.join(__dirname, 'views', fileName);

  fs.readFile(filePath, 'utf8', (err, htmlContent) => {
    if (err) {
      console.error(`Failed to read ${fileName}:`, err.message);
      res.status(500).type('text/plain').send('Internal Server Error: Could not load page');
      return;
    }

    res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(htmlContent);
  });
}

app.get('/', (req, res) => {
  serveHtml(res, 'home.html');
});

app.get('/about', (req, res) => {
  serveHtml(res, 'about.html');
});

app.get('/contact', (req, res) => {
  serveHtml(res, 'contact.html');
});

app.use((req, res) => {
  res.status(404).type('text/html').send('<h1>404 - Page Not Found</h1><a href="/">Go Home</a>');
});

app.listen(PORT, () => {
  console.log(`Express HTML server running at http://localhost:${PORT}/`);
  console.log(`  Home:    http://localhost:${PORT}/`);
  console.log(`  About:   http://localhost:${PORT}/about`);
  console.log(`  Contact: http://localhost:${PORT}/contact`);
});
