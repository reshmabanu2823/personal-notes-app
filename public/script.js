const form = document.getElementById('noteForm');
const notesList = document.getElementById('notesList');

window.onload = loadNotes;

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const note = {
    title: document.getElementById('title').value.trim(),
    content: document.getElementById('content').value.trim(),
  };

  if (!note.title || !note.content) {
    alert('Please fill in both fields');
    return;
  }

  fetch('/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(note),
  })
    .then((res) => res.json())
    .then((data) => {
      alert(data.message);
      form.reset();
      loadNotes();
    })
    .catch((err) => console.error('Error:', err));
});

function loadNotes() {
  fetch('/notes')
    .then((res) => res.json())
    .then((notes) => {
      notesList.innerHTML = '';
      notes.reverse().forEach((note) => {
        const div = document.createElement('div');
        div.classList.add('note');
        div.innerHTML = `
          <h3>${note.title}</h3>
          <p>${note.content}</p>
          <small>${note.date}</small>
        `;
        notesList.appendChild(div);
      });
    });
}
