import { useState } from 'react';
import { energyLabel } from '../data/plannerData';

export default function TaskSetCard({
  setDef,
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onRescueTask,
  onStartFocus,
  isExtra = false
}) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [energy, setEnergy] = useState('medium');

  const doneCount = tasks.filter((t) => t.completed).length;
  const countLabel = setDef.id === 'not_completed' || isExtra ? `${tasks.length}` : `${doneCount}/${tasks.length}`;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask(setDef.id, trimmed, time, energy);
    setTitle('');
    setTime('');
  }

  return (
    <article className={isExtra ? 'panel extra-panel' : 'set-card'}>
      <div className="panel-header">
        <div className="panel-title">
          <span className={`dot dot-${setDef.id}`} />
          <h3>{setDef.name}</h3>
        </div>
        <span className="badge-count">{countLabel}</span>
      </div>
      <p className="panel-sub">{setDef.sub}</p>

      {setDef.id !== 'not_completed' && (
        <form className="quick-add-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`+ Add to ${setDef.name}...`}
            required
          />
          {setDef.hasTime && (
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              title="Optional scheduled time"
            />
          )}
          <select
            className="mini-energy"
            value={energy}
            onChange={(e) => setEnergy(e.target.value)}
            title="Energy level"
          >
            <option value="medium">🌤</option>
            <option value="high">⚡</option>
            <option value="low">🌙</option>
          </select>
          <button type="submit" className="btn-icon" title="Add task">+</button>
        </form>
      )}

      <ul className="task-list">
        {tasks.length === 0 ? (
          <li className="empty-state">
            {setDef.id === 'not_completed'
              ? 'All caught up — nothing missed!'
              : isExtra
                ? 'No extra tasks yet.'
                : 'No tasks match this filter.'}
          </li>
        ) : (
          tasks.map((task) => (
            <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-left">
                {task.set !== 'not_completed' && (
                  <input
                    type="checkbox"
                    className="task-check"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                  />
                )}
                <div className="task-info">
                  <div className="task-title">{task.title}</div>
                  <div className="task-meta">
                    {task.time && <span className="meta-tag">🕒 {task.time}</span>}
                    <span className="meta-tag">{energyLabel(task.energy)}</span>
                    <span className="meta-tag">+{task.points} pts</span>
                    {task.set === 'habit' && (
                      <span className="meta-tag habit-streak">🔥 {task.streak}d streak</span>
                    )}
                    {task.focusMins > 0 && (
                      <span className="meta-tag">⏱ {task.focusMins}m focused</span>
                    )}
                    {task.set === 'not_completed' && task.missedCount >= 3 && (
                      <span className="meta-tag miss-warn">⚠ Missed {task.missedCount}x</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="task-actions">
                {task.set === 'not_completed' ? (
                  <>
                    <button type="button" className="tiny-btn" onClick={() => onRescueTask(task.id)}>
                      Do Today
                    </button>
                    <button type="button" className="tiny-btn danger" onClick={() => onDeleteTask(task.id)}>
                      Drop
                    </button>
                  </>
                ) : (
                  <>
                    {(setDef.hasTimer || isExtra) && (
                      <button
                        type="button"
                        className="tiny-btn"
                        onClick={() => onStartFocus(task)}
                        title="Start Focus Timer"
                      >
                        ▶ Focus
                      </button>
                    )}
                    <button
                      type="button"
                      className="tiny-btn danger"
                      onClick={() => onDeleteTask(task.id)}
                      title="Remove"
                    >
                      ×
                    </button>
                  </>
                )}
              </div>
            </li>
          ))
        )}
      </ul>
    </article>
  );
}
