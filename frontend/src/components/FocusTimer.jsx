import { useEffect, useState } from 'react';

const PRESETS = [
  { mins: 25, label: '25m Pomodoro' },
  { mins: 50, label: '50m Deep' },
  { mins: 5, label: '5m Break' }
];

export default function FocusTimer({ task, onClose, onFinishSession }) {
  const [presetMins, setPresetMins] = useState(25);
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setPresetMins(25);
    setRemainingSec(25 * 60);
    setRunning(false);
  }, [task?.id]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          onFinishSession(task.id, presetMins);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, presetMins, task?.id, onFinishSession]);

  if (!task) return null;

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  function selectPreset(mins) {
    setRunning(false);
    setPresetMins(mins);
    setRemainingSec(mins * 60);
  }

  function handleFinishNow() {
    setRunning(false);
    const elapsed = Math.max(1, Math.round((presetMins * 60 - remainingSec) / 60) || presetMins);
    onFinishSession(task.id, elapsed);
  }

  return (
    <div className="focus-widget">
      <div className="focus-header">
        <span className="focus-badge">⏱ Focus Timer</span>
        <button type="button" className="close-x" onClick={onClose} title="Close timer">
          ×
        </button>
      </div>
      <p className="focus-task-name">{task.title}</p>
      <div className="focus-display">{mm}:{ss}</div>
      <div className="focus-presets">
        {PRESETS.map((p) => (
          <button
            key={p.mins}
            type="button"
            className={`chip ${presetMins === p.mins ? 'active' : ''}`}
            onClick={() => selectPreset(p.mins)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="focus-controls">
        <button type="button" className="btn btn-primary" onClick={() => setRunning((r) => !r)}>
          {running ? 'Pause' : remainingSec < presetMins * 60 ? 'Resume' : 'Start'}
        </button>
        <button type="button" className="btn btn-soft" onClick={() => selectPreset(presetMins)}>
          Reset
        </button>
        <button type="button" className="btn btn-soft" onClick={handleFinishNow}>
          Finish & Check-in
        </button>
      </div>
    </div>
  );
}
