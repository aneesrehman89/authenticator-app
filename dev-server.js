// Local stand-in for Vercel: serves public/ and runs api/config.js.
// Usage: node dev-server.js   (reads WEB3FORMS_KEY from .env)
const http = require('http');
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const config = require('./api/config');
const page = path.join(__dirname, 'public', 'index.html');
const port = process.env.PORT || 3000;

http.createServer((req, res) => {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };

  const { pathname } = new URL(req.url, 'http://localhost');
  if (pathname === '/api/config') return config(req, res);
  if (pathname === '/' || pathname === '/index.html') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return fs.createReadStream(page).pipe(res);
  }
  res.status(404).end('Not found');
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
