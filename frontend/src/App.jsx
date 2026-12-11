import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_STATE,
  ROUTINE_PROFILES,
  SET_DEFS,
  STORAGE_KEY
} from './data/plannerData';
import TaskSetCard from './components/TaskSetCard';
import FocusTimer from './components/FocusTimer';
import ReminderToast from './components/ReminderToast';
import MorningKickoffModal from './components/MorningKickoffModal';
import WeeklyReviewModal from './components/WeeklyReviewModal';
import { createItem, deleteItem, fetchItems, updateItem } from './api/itemsApi';

const EXTRA_SET_DEF = {
  id: 'extra',
  name: 'Extra Things',
  sub: 'Quick-add unexpected tasks mid-day',
  hasTime: false,
  hasTimer: true
};

const MOODS = [
  { val: 1, icon: '😫', label: 'Drained' },
  { val: 2, icon: '😕', label: 'Low' },
  { val: 3, icon: '😐', label: 'Okay' },
  { val: 4, icon: '🙂', label: 'Good' },
  { val: 5, icon: '🤩', label: 'Great' }
];

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback to default state
  }
  return structuredClone(DEFAULT_STATE);
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [toastMsg, setToastMsg] = useState('');
  const [reminderMenuOpen, setReminderMenuOpen] = useState(false);
  const [activeReminder, setActiveReminder] = useState(null);
  const [focusTask, setFocusTask] = useState(null);
  const [morningOpen, setMorningOpen] = useState(false);
  const [weeklyOpen, setWeeklyOpen] = useState(false);
  const [eodSaved, setEodSaved] = useState(false);
  const [newRewardTitle, setNewRewardTitle] = useState('');
  const [newRewardCost, setNewRewardCost] = useState(50);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    fetchItems()
      .then((items) => {
        setState((prev) => ({ ...prev, tasks: items }));
        setApiConnected(true);
      })
      .catch(() => {
        setApiConnected(false);
      });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const notify = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const id = setTimeout(() => setToastMsg(''), 2500);
    return () => clearTimeout(id);
  }, [toastMsg]);

  const { overallPct, setStats } = useMemo(() => {
    const active = state.tasks.filter((t) => t.set !== 'not_completed' && t.set !== 'extra');
    const done = active.filter((t) => t.completed).length;
    const pct = active.length ? Math.round((done / active.length) * 100) : 0;
    const stats = SET_DEFS.filter((s) => s.id !== 'not_completed').map((s) => {
      const items = state.tasks.filter((t) => t.set === s.id);
      return { id: s.id, name: s.name, done: items.filter((t) => t.completed).length, total: items.length };
    });
    return { overallPct: pct, setStats: stats };
  }, [state.tasks]);

  const ringOffset = 144.5 - (overallPct / 100) * 144.5;
  const targetReward = state.rewards.find((r) => r.id === state.targetRewardId) || state.rewards[0];

  async function handleAddTask(setId, title, time, energy) {
    const draft = {
      id: `t-${Date.now()}`,
      set: setId,
      title,
      time: time || '',
      energy: energy || 'medium',
      points: setId === 'study_work' ? 20 : 10,
      completed: false,
      streak: setId === 'habit' ? 1 : 0,
      missedCount: 0,
      focusMins: 0
    };
    const label = setId === 'extra' ? 'Extra Things' : SET_DEFS.find((s) => s.id === setId)?.name;
    if (apiConnected) {
      try {
        const created = await createItem(draft);
        setState((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
        notify(`Saved to DB (${label})`);
        return;
      } catch {
        // fallback to local
      }
    }
    setState((prev) => ({ ...prev, tasks: [...prev.tasks, draft] }));
    notify(`Added to ${label}`);
  }

  async function handleToggleTask(id) {
    const target = state.tasks.find((t) => t.id === id);
    if (!target) return;
    const completed = !target.completed;
    const deltaPts = completed ? target.points : -target.points;
    const streak = target.set === 'habit' ? (completed ? target.streak + 1 : Math.max(0, target.streak - 1)) : target.streak;

    setState((prev) => ({
      ...prev,
      points: Math.max(0, prev.points + deltaPts),
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed, streak } : t))
    }));
    if (deltaPts > 0) notify(`Completed! +${deltaPts} pts ⭐`);

    if (apiConnected && typeof id === 'number') {
      try {
        await updateItem(id, { completed, streak });
      } catch {
        // ignore network error
      }
    }
  }

  async function handleDeleteTask(id) {
    setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
    if (apiConnected && typeof id === 'number') {
      try {
        await deleteItem(id);
      } catch {
        // ignore network error
      }
    }
  }

  async function handleRescueTask(id) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, set: 'todo' } : t))
    }));
    notify('Moved to Things to Do!');
    if (apiConnected && typeof id === 'number') {
      try {
        await updateItem(id, { set: 'todo' });
      } catch {
        // ignore network error
      }
    }
  }

  function handleSwitchProfile(profileKey) {
    setState((prev) => {
      const completedTitles = new Set(
        prev.tasks.filter((t) => t.set === 'routine' && t.completed).map((t) => t.title)
      );
      const others = prev.tasks.filter((t) => t.set !== 'routine');
      const loaded = ROUTINE_PROFILES[profileKey].map((item, idx) => ({
        id: `rt-${profileKey}-${idx}-${Date.now()}`,
        set: 'routine',
        title: item.title,
        time: item.time,
        energy: item.energy,
        points: item.points,
        completed: completedTitles.has(item.title),
        streak: 0,
        missedCount: 0,
        focusMins: 0
      }));
      return { ...prev, profile: profileKey, tasks: [...loaded, ...others] };
    });
    notify(`Switched to ${profileKey} routine profile`);
  }

  function handleClaimReward(id) {
    const rw = state.rewards.find((r) => r.id === id);
    if (!rw || state.points < rw.cost) return;
    setState((prev) => ({
      ...prev,
      points: prev.points - rw.cost,
      rewards: prev.rewards.map((r) => (r.id === id ? { ...r, claimed: r.claimed + 1 } : r))
    }));
    notify(rw.isFreeze ? '🧊 Streak Freeze Pass activated!' : `🎉 Reward claimed: ${rw.title}`);
  }

  function handleAddReward(e) {
    e.preventDefault();
    const title = newRewardTitle.trim();
    if (!title) return;
    const cost = Number(newRewardCost) || 50;
    setState((prev) => ({
      ...prev,
      rewards: [...prev.rewards, { id: `rw-${Date.now()}`, title, cost, isFreeze: false, claimed: 0 }]
    }));
    setNewRewardTitle('');
    notify('Custom reward added!');
  }

  function handleSaveEod() {
    setEodSaved(true);
    setTimeout(() => setEodSaved(false), 2500);
    notify('Day snapshot & reflection saved!');
  }

  function triggerReminder(type, specificTask = null) {
    setReminderMenuOpen(false);
    const pending = state.tasks.filter((t) => !t.completed && t.set !== 'not_completed');
    const task = specificTask || pending[0] || state.tasks[0];
    if (!task) return;
    setActiveReminder({ type, task });
  }

  const handleFinishFocus = useCallback((taskId, elapsedMins) => {
    let finishedTask = null;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        finishedTask = { ...t, focusMins: (t.focusMins || 0) + elapsedMins };
        return finishedTask;
      })
    }));
    setFocusTask(null);
    if (finishedTask) {
      setActiveReminder({ type: 'after', task: finishedTask });
    }
  }, []);

  function handleSaveMorning({ rolloverIds, priority, rewardId }) {
    setState((prev) => ({
      ...prev,
      topPriority: priority || prev.topPriority,
      targetRewardId: rewardId || prev.targetRewardId,
      tasks: prev.tasks.map((t) => (rolloverIds.includes(t.id) ? { ...t, set: 'todo' } : t))
    }));
    setMorningOpen(false);
    notify('Morning kickoff saved — have a great day!');
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function handleExportJson() {
    downloadFile('daycraft-backup.json', JSON.stringify(state, null, 2), 'application/json');
    notify('JSON backup downloaded');
  }

  function handleExportMarkdown() {
    const lines = [
      '# DayCraft Daily Log',
      `**Priority:** ${state.topPriority}`,
      `**Points:** ${state.points}`,
      ''
    ];
    [...SET_DEFS, EXTRA_SET_DEF].forEach((s) => {
      const items = state.tasks.filter((t) => t.set === s.id);
      if (!items.length) return;
      lines.push(`## ${s.name}`);
      items.forEach((t) => lines.push(`- [${t.completed ? 'x' : ' '}] ${t.title}${t.time ? ` (${t.time})` : ''}`));
      lines.push('');
    });
    lines.push(`## End-of-Day Note (Mood: ${state.eodMood}/5)`, state.eodNote || '_None_');
    downloadFile('daycraft-daily-log.md', lines.join('\n'), 'text/markdown');
    notify('Markdown log downloaded');
  }

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const filterTasks = (setId) =>
    state.tasks.filter((t) => t.set === setId && (state.energyFilter === 'all' || t.energy === state.energyFilter));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand">
            <span className="brand-logo">✦</span>
            <div>
              <h1>DayCraft</h1>
              <p className="date-label">{todayStr}</p>
            </div>
          </div>
          <div className="profile-switcher">
            <select
              value={state.profile}
              onChange={(e) => handleSwitchProfile(e.target.value)}
              title="Switch Daily Routine Profile"
            >
              <option value="regular">📅 Regular Day</option>
              <option value="weekend">🌿 Weekend</option>
              <option value="crunch">🔥 Exam / Crunch Day</option>
            </select>
          </div>
        </div>

        <div className="topbar-stats">
          <div className="stat-pill" title="Backend SQLite API Status">
            <span>{apiConnected ? '🟢' : '⚪'}</span>
            <span>{apiConnected ? 'API Connected' : 'Local Mode'}</span>
          </div>
          <div className="stat-pill streak-pill" title="Daily Goal Streak">
            <span>🔥</span>
            <strong>{state.streak}</strong>
            <span>day streak</span>
          </div>
          <div className="stat-pill points-pill" title="Available Reward Points">
            <span>⭐</span>
            <strong>{state.points}</strong>
            <span>pts</span>
          </div>
        </div>

        <div className="topbar-actions">
          <button type="button" className="btn btn-soft" onClick={() => setMorningOpen(true)}>
            ☀️ Set My Day
          </button>
          <div className="dropdown-wrap">
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => setReminderMenuOpen((o) => !o)}
            >
              🔔 Reminders
            </button>
            {reminderMenuOpen && (
              <div className="dropdown-menu">
                <button type="button" onClick={() => triggerReminder('before')}>
                  ⏳ Preview "Before" Reminder
                </button>
                <button type="button" onClick={() => triggerReminder('after')}>
                  ✅ Preview "After" Check-in
                </button>
              </div>
            )}
          </div>
          <button type="button" className="btn btn-soft" onClick={() => setWeeklyOpen(true)}>
            📊 Weekly Review
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setWeeklyOpen(true)}>
            💾 Export
          </button>
        </div>
      </header>

      <section className="overview-strip">
        <div className="progress-card">
          <div className="progress-ring-wrap">
            <svg className="progress-ring" width="56" height="56" viewBox="0 0 56 56">
              <circle className="ring-bg" cx="28" cy="28" r="23" />
              <circle
                className="ring-fill"
                cx="28"
                cy="28"
                r="23"
                style={{ strokeDashoffset: ringOffset }}
              />
            </svg>
            <span className="ring-text">{overallPct}%</span>
          </div>
          <div className="progress-meta">
            <div className="progress-title-row">
              <h2>Today's Progress</h2>
              <span className="priority-badge">
                🎯 Priority: {state.topPriority || 'Set in Morning Kickoff'}
              </span>
            </div>
            <div className="set-pills">
              {setStats.map((s) => (
                <span key={s.id} className="set-mini-pill">
                  {s.name}: {s.done}/{s.total}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="filter-card">
          <span className="filter-label">Energy Filter:</span>
          <div className="energy-filters">
            {[
              { key: 'all', label: 'All' },
              { key: 'high', label: '⚡ High' },
              { key: 'medium', label: '🌤 Medium' },
              { key: 'low', label: '🌙 Low' }
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                className={`chip ${state.energyFilter === f.key ? 'active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, energyFilter: f.key }))}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="workspace">
        <section className="sets-grid">
          {SET_DEFS.map((setDef) => (
            <TaskSetCard
              key={setDef.id}
              setDef={setDef}
              tasks={filterTasks(setDef.id)}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onRescueTask={handleRescueTask}
              onStartFocus={setFocusTask}
            />
          ))}
        </section>

        <aside className="side-column">
          <TaskSetCard
            setDef={EXTRA_SET_DEF}
            tasks={filterTasks('extra')}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onRescueTask={handleRescueTask}
            onStartFocus={setFocusTask}
            isExtra
          />

          <div className="panel rewards-panel">
            <div className="panel-header">
              <div className="panel-title">
                <span>🎁</span>
                <h3>Self-Rewards</h3>
              </div>
              <span className="points-tag">{state.points} pts</span>
            </div>
            <div className="target-reward-box">
              <span>Today's Goal Reward:</span>
              <strong>
                {targetReward ? `${targetReward.title} (${targetReward.cost} pts)` : 'None selected'}
              </strong>
            </div>
            <ul className="reward-list">
              {state.rewards.map((rw) => {
                const canAfford = state.points >= rw.cost;
                return (
                  <li key={rw.id} className="reward-item">
                    <div>
                      <div><strong>{rw.title}</strong></div>
                      <div className="reward-cost">{rw.cost} pts • Claimed {rw.claimed}x</div>
                    </div>
                    <button
                      type="button"
                      className={`btn ${canAfford ? 'btn-primary' : 'btn-soft'}`}
                      disabled={!canAfford}
                      onClick={() => handleClaimReward(rw.id)}
                    >
                      {canAfford ? 'Claim' : 'Locked'}
                    </button>
                  </li>
                );
              })}
            </ul>
            <form className="add-reward-form" onSubmit={handleAddReward}>
              <input
                type="text"
                value={newRewardTitle}
                onChange={(e) => setNewRewardTitle(e.target.value)}
                placeholder="New reward (e.g. 30m game)"
                required
              />
              <input
                type="number"
                min="10"
                step="5"
                value={newRewardCost}
                onChange={(e) => setNewRewardCost(e.target.value)}
                required
              />
              <button type="submit" className="btn-icon" title="Add reward">+</button>
            </form>
          </div>

          <div className="panel eod-panel">
            <div className="panel-header">
              <div className="panel-title">
                <span>🌙</span>
                <h3>End-of-Day Note</h3>
              </div>
              {eodSaved && <span className="saved-indicator">Saved ✓</span>}
            </div>
            <div className="mood-row">
              <span>Mood / Energy:</span>
              <div className="mood-buttons">
                {MOODS.map((m) => (
                  <button
                    key={m.val}
                    type="button"
                    className={`mood-btn ${state.eodMood === m.val ? 'active' : ''}`}
                    title={m.label}
                    onClick={() => setState((prev) => ({ ...prev, eodMood: m.val }))}
                  >
                    {m.icon}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={4}
              value={state.eodNote}
              onChange={(e) => setState((prev) => ({ ...prev, eodNote: e.target.value }))}
              placeholder="How did today go? What distracted you? What's the #1 focus for tomorrow?"
            />
            <button type="button" className="btn btn-primary full-width" onClick={handleSaveEod}>
              Save Day Snapshot
            </button>
          </div>
        </aside>
      </main>

      <FocusTimer
        task={focusTask}
        onClose={() => setFocusTask(null)}
        onFinishSession={handleFinishFocus}
      />

      <ReminderToast
        reminder={activeReminder}
        onDismiss={() => setActiveReminder(null)}
        onStartFocus={(t) => {
          setActiveReminder(null);
          setFocusTask(t);
        }}
        onMarkDone={(id) => {
          const t = state.tasks.find((x) => x.id === id);
          if (t && !t.completed) handleToggleTask(id);
          setActiveReminder(null);
        }}
        onSnooze={() => {
          setActiveReminder(null);
          notify('Snoozed check-in by 15 minutes');
        }}
        onMoveExtra={(id) => {
          setState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? { ...t, set: 'extra' } : t))
          }));
          setActiveReminder(null);
          notify('Moved to Extra Things');
        }}
        onMoveMissed={(id) => {
          setState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) =>
              t.id === id ? { ...t, set: 'not_completed', missedCount: (t.missedCount || 0) + 1 } : t
            )
          }));
          setActiveReminder(null);
          notify('Moved to Not Completed');
        }}
      />

      <MorningKickoffModal
        isOpen={morningOpen}
        activeProfile={state.profile}
        missedTasks={state.tasks.filter((t) => t.set === 'not_completed')}
        rewards={state.rewards}
        initialPriority={state.topPriority}
        initialRewardId={state.targetRewardId}
        onSwitchProfile={handleSwitchProfile}
        onClose={() => setMorningOpen(false)}
        onSave={handleSaveMorning}
      />

      <WeeklyReviewModal
        isOpen={weeklyOpen}
        state={state}
        todayPct={overallPct}
        onClose={() => setWeeklyOpen(false)}
        onExportJson={handleExportJson}
        onExportMarkdown={handleExportMarkdown}
        onPrint={() => {
          setWeeklyOpen(false);
          setTimeout(() => window.print(), 100);
        }}
      />

      {toastMsg && <div className="mini-toast">{toastMsg}</div>}
    </div>
  );
}
