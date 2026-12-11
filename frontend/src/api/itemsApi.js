const API_BASE = 'http://localhost:5000/api';

export function mapDbItemToTask(row) {
  return {
    id: row.id,
    set: row.set_name || 'todo',
    title: row.title,
    time: row.scheduled_time || '',
    energy: row.energy || 'medium',
    points: row.points ?? 10,
    completed: Boolean(row.completed),
    streak: row.streak ?? 0,
    missedCount: row.missed_count ?? 0,
    focusMins: row.focus_mins ?? 0
  };
}

export async function fetchItems() {
  const res = await fetch(`${API_BASE}/items`);
  if (!res.ok) throw new Error('Failed to fetch items');
  const rows = await res.json();
  return rows.map(mapDbItemToTask);
}

export async function createItem(task) {
  const res = await fetch(`${API_BASE}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: task.title,
      set_name: task.set,
      scheduled_time: task.time || '',
      energy: task.energy || 'medium',
      points: task.points ?? 10,
      completed: task.completed ? 1 : 0
    })
  });
  if (!res.ok) throw new Error('Failed to create item');
  return mapDbItemToTask(await res.json());
}

export async function updateItem(id, updates) {
  const payload = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.set !== undefined) payload.set_name = updates.set;
  if (updates.time !== undefined) payload.scheduled_time = updates.time;
  if (updates.energy !== undefined) payload.energy = updates.energy;
  if (updates.points !== undefined) payload.points = updates.points;
  if (updates.completed !== undefined) payload.completed = updates.completed ? 1 : 0;
  if (updates.streak !== undefined) payload.streak = updates.streak;
  if (updates.missedCount !== undefined) payload.missed_count = updates.missedCount;
  if (updates.focusMins !== undefined) payload.focus_mins = updates.focusMins;

  const res = await fetch(`${API_BASE}/items/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update item');
  return mapDbItemToTask(await res.json());
}

export async function deleteItem(id) {
  const res = await fetch(`${API_BASE}/items/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete item');
  return res.json();
}
