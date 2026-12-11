import { useState } from 'react';

const PROFILE_OPTIONS = [
  { key: 'regular', label: '📅 Regular Day' },
  { key: 'weekend', label: '🌿 Weekend' },
  { key: 'crunch', label: '🔥 Exam / Crunch' }
];

export default function MorningKickoffModal({
  isOpen,
  activeProfile,
  missedTasks,
  rewards,
  initialPriority,
  initialRewardId,
  onSwitchProfile,
  onClose,
  onSave
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [priority, setPriority] = useState(initialPriority || '');
  const [rewardId, setRewardId] = useState(initialRewardId || rewards[0]?.id || '');

  if (!isOpen) return null;

  function toggleRollover(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleSave() {
    onSave({ rolloverIds: selectedIds, priority: priority.trim(), rewardId });
  }

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h2>☀️ Morning "Set My Day" Kickoff</h2>
          <button type="button" className="close-x" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="kickoff-section">
            <h3>1. Active Routine Profile</h3>
            <p className="muted">Your Daily Routine & Habits are loaded. Switch profile anytime:</p>
            <div className="kickoff-profiles">
              {PROFILE_OPTIONS.map((p) => (
                <button
                  key={p.key}
                  type="button"
                  className={`chip ${activeProfile === p.key ? 'active' : ''}`}
                  onClick={() => onSwitchProfile(p.key)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="kickoff-section">
            <h3>2. Pull from Yesterday's Not Completed</h3>
            <div className="kickoff-list">
              {missedTasks.length === 0 ? (
                <p className="muted">No missed tasks from yesterday!</p>
              ) : (
                missedTasks.map((t) => (
                  <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(t.id)}
                      onChange={() => toggleRollover(t.id)}
                    />
                    <span>{t.title}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="kickoff-section">
            <h3>3. Today's #1 Priority & Target Reward</h3>
            <input
              type="text"
              className="full-input"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              placeholder="What is your #1 must-do today?"
            />
            <select
              className="full-input"
              value={rewardId}
              onChange={(e) => setRewardId(e.target.value)}
            >
              {rewards.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} ({r.cost} pts)
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={handleSave}>
            Start My Day →
          </button>
        </div>
      </div>
    </div>
  );
}
