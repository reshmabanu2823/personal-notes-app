const form = document.getElementById('noteForm');
const notesList = document.getElementById('notesList');

// Load all notes
async function loadNotes() {
  const res = await fetch('/notes');
  const notes = await res.json();
  displayNotes(notes);
}

// Display notes
function displayNotes(notes) {
  notesList.innerHTML = '';
  notes.forEach(note => {
    const div = document.createElement('div');
    div.classList.add('note');
    div.innerHTML = `
      <h3>${note.title}</h3>
      <p>${note.content}</p>
      <button onclick="deleteNote('${note.title}')">Delete</button>
    `;
    notesList.appendChild(div);
  });
}

// Add new note
form.addEventListener('submit', async e => {
  e.preventDefault();
  const note = {
    title: document.getElementById('title').value,
    content: document.getElementById('content').value
  };

  await fetch('/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(note)
  });

  form.reset();
  loadNotes();
});

// Delete note
async function deleteNote(title) {
  await fetch('/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title })
  });
  loadNotes();
}

loadNotes();
