const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const dataPath = path.join(__dirname, 'data', 'notes.json');

// 🧾 Serve the frontend (HTML, CSS, JS)
const server = http.createServer((req, res) => {
  if (req.method === 'GET') {
    if (req.url === '/') {
      fs.readFile('./public/index.html', (err, data) => {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      });
    } else if (req.url.endsWith('.css')) {
      fs.readFile(`.${req.url}`, (err, data) => {
        res.writeHead(200, { 'Content-Type': 'text/css' });
        res.end(data);
      });
    } else if (req.url.endsWith('.js')) {
      fs.readFile(`.${req.url}`, (err, data) => {
        res.writeHead(200, { 'Content-Type': 'application/javascript' });
        res.end(data);
      });
    } else if (req.url === '/notes') {
      fs.readFile(dataPath, 'utf8', (err, data) => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data || '[]');
      });
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  }

  // ✏️ Add new note
  else if (req.method === 'POST' && req.url === '/add') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      const newNote = JSON.parse(body);

      fs.readFile(dataPath, 'utf8', (err, data) => {
        const notes = data ? JSON.parse(data) : [];
        notes.push(newNote);

        fs.writeFile(dataPath, JSON.stringify(notes, null, 2), () => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true }));
        });
      });
    });
  }

  // 🗑️ Delete note by title
  else if (req.method === 'POST' && req.url === '/delete') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      const { title } = JSON.parse(body);
      fs.readFile(dataPath, 'utf8', (err, data) => {
        const notes = JSON.parse(data || '[]');
        const filtered = notes.filter(n => n.title !== title);
        fs.writeFile(dataPath, JSON.stringify(filtered, null, 2), () => {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true }));
        });
      });
    });
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
