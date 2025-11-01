const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4015;

const server = http.createServer((req, res) => {
  const filePath = path.join(
    __dirname,
    req.url === '/' ? 'public/index.html' : `public${req.url}`
  );

  const ext = path.extname(filePath);
  const contentType = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
  }[ext] || 'text/plain';

  if (req.method === 'GET' && req.url.startsWith('/public')) {
    res.writeHead(404);
    return res.end('Not Found');
  }

  // Serve frontend
  if (req.method === 'GET' && (req.url === '/' || ext)) {
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end('File Not Found');
      }
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  }

  // Fetch all notes
  else if (req.url === '/notes' && req.method === 'GET') {
    const notesPath = path.join(__dirname, 'data', 'notes.json');
    if (!fs.existsSync(notesPath)) fs.writeFileSync(notesPath, '[]');
    const data = fs.readFileSync(notesPath);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(data);
  }

  // Add a new note
  else if (req.url === '/notes' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const newNote = JSON.parse(body);
        const notesPath = path.join(__dirname, 'data', 'notes.json');
        const notes = fs.existsSync(notesPath)
          ? JSON.parse(fs.readFileSync(notesPath))
          : [];

        notes.push({
          title: newNote.title,
          content: newNote.content,
          date: new Date().toLocaleString(),
        });

        fs.writeFileSync(notesPath, JSON.stringify(notes, null, 2));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Note added!' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, message: 'Invalid JSON' }));
      }
    });
  }

  // Not found
  else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
