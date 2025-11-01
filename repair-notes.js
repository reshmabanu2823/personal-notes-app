const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'data', 'notes.json');
const backup = path.join(__dirname, 'data', `notes.json.bak.${Date.now()}`);

try {
  if (!fs.existsSync(file)) {
    console.log('No notes.json found — creating new empty file.');
    fs.writeFileSync(file, '[]', 'utf8');
    return;
  }

  // Backup first
  fs.copyFileSync(file, backup);
  console.log('Backup created:', backup);

  // Read as buffer and try to decode as UTF-8
  const buf = fs.readFileSync(file);
  let text = buf.toString('utf8');

  // Remove replacement characters that often appear as �
  const cleaned = text.replace(/\uFFFD/g, '');

  // Try parsing JSON
  try {
    JSON.parse(cleaned);
    // If parsing succeeds, write cleaned text back
    fs.writeFileSync(file, cleaned, 'utf8');
    console.log('Repaired notes.json (cleaned replacement characters).');
  } catch (e) {
    // Could not parse — replace with empty array
    fs.writeFileSync(file, '[]', 'utf8');
    console.log('Could not parse file; replaced notes.json with empty array [].');
  }
} catch (err) {
  console.error('Repair failed:', err);
}
