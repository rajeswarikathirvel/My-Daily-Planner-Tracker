const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/items', (req, res) => {
  const rows = db.prepare('SELECT * FROM items ORDER BY id DESC').all();
  res.json(rows);
});

app.post('/api/items', (req, res) => {
  const {
    title,
    set_name = 'todo',
    scheduled_time = '',
    energy = 'medium',
    points = 10,
    completed = 0
  } = req.body || {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  const info = db
    .prepare(
      `INSERT INTO items (title, set_name, scheduled_time, energy, points, completed)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(title.trim(), set_name, scheduled_time, energy, Number(points) || 10, completed ? 1 : 0);

  const created = db.prepare('SELECT * FROM items WHERE id = ?').get(info.lastInsertRowid);
  return res.status(201).json(created);
});

app.patch('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const {
    title = existing.title,
    set_name = existing.set_name,
    scheduled_time = existing.scheduled_time,
    energy = existing.energy,
    points = existing.points,
    completed = existing.completed,
    streak = existing.streak,
    missed_count = existing.missed_count,
    focus_mins = existing.focus_mins
  } = req.body || {};

  db.prepare(
    `UPDATE items
     SET title = ?, set_name = ?, scheduled_time = ?, energy = ?, points = ?, completed = ?, streak = ?, missed_count = ?, focus_mins = ?
     WHERE id = ?`
  ).run(
    title,
    set_name,
    scheduled_time,
    energy,
    Number(points),
    completed ? 1 : 0,
    Number(streak),
    Number(missed_count),
    Number(focus_mins),
    id
  );

  const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
  return res.json(updated);
});

app.delete('/api/items/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item id' });
  }

  const info = db.prepare('DELETE FROM items WHERE id = ?').run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Item not found' });
  }
  return res.json({ deleted: true, id });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
