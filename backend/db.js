const path = require('path');
const Database = require('better-sqlite3');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    set_name TEXT NOT NULL DEFAULT 'todo',
    scheduled_time TEXT DEFAULT '',
    energy TEXT NOT NULL DEFAULT 'medium',
    points INTEGER NOT NULL DEFAULT 10,
    completed INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    missed_count INTEGER NOT NULL DEFAULT 0,
    focus_mins INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const { count } = db.prepare('SELECT COUNT(*) AS count FROM items').get();
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO items (title, set_name, scheduled_time, energy, points, completed, streak)
    VALUES (@title, @set_name, @scheduled_time, @energy, @points, @completed, @streak)
  `);
  insert.run({
    title: 'Finish System Design Notes',
    set_name: 'study_work',
    scheduled_time: '14:00',
    energy: 'high',
    points: 25,
    completed: 0,
    streak: 0
  });
  insert.run({
    title: 'Read 15 pages non-fiction',
    set_name: 'habit',
    scheduled_time: '',
    energy: 'low',
    points: 15,
    completed: 1,
    streak: 5
  });
}

module.exports = db;
