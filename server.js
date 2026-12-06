// Preview the digital business card on this computer before putting it online.
// Uses only Node.js built-in modules. Start it with:  node server.js
// The live card is on GitHub Pages and does not use this file.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 4000;

// The only files visitors can open.
const PAGES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/script.js': ['script.js', 'text/javascript; charset=utf-8'],
  '/icon.jpg': ['icon.jpg', 'image/jpeg'],
  '/Banupriya.vcf': ['Banupriya.vcf', 'text/vcard; charset=utf-8'],
};

// Send a plain text reply.
function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

// Send one of the files listed in PAGES.
function sendPage(res, [fileName, contentType]) {
  fs.readFile(path.join(__dirname, fileName), (error, content) => {
    if (error) {
      console.error(error);
      return sendText(res, 500, 'This page could not be loaded.');
    }
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendText(res, 405, 'Method not allowed.');
  }

  const route = req.url.split('?')[0];
  if (Object.hasOwn(PAGES, route)) return sendPage(res, PAGES[route]);

  sendText(res, 404, 'Page not found.');
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Close the other program and try again.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Your card is ready: http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop.');
});
