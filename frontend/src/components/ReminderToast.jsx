export default function ReminderToast({
  reminder,
  onDismiss,
  onStartFocus,
  onMarkDone,
  onSnooze,
  onMoveExtra,
  onMoveMissed
}) {
  if (!reminder) return null;
  const { type, task } = reminder;

  return (
    <div className="reminder-toast">
      <div className="reminder-badge">
        {type === 'before' ? '⏳ Before Reminder (10m heads-up)' : '✅ After Check-in'}
      </div>
      <h4>{type === 'before' ? task.title : `Did you finish "${task.title}"?`}</h4>
      <p>
        {type === 'before'
          ? `Scheduled ${task.time || 'soon'} — clear your workspace and get ready.`
          : 'Pick a quick action to update your tracker:'}
      </p>
      <div className="reminder-actions">
        {type === 'before' ? (
          <>
            <button type="button" className="btn btn-primary" onClick={onDismiss}>
              Got it
            </button>
            <button type="button" className="btn btn-soft" onClick={() => onStartFocus(task)}>
              ▶ Start Focus
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-primary" onClick={() => onMarkDone(task.id)}>
              ✓ Done (+{task.points} pts)
            </button>
            <button type="button" className="btn btn-soft" onClick={onSnooze}>
              ⏰ +15 mins
            </button>
            <button type="button" className="btn btn-soft" onClick={() => onMoveExtra(task.id)}>
              📥 Move to Extra
            </button>
            <button type="button" className="btn btn-soft" onClick={() => onMoveMissed(task.id)}>
              ↩ Not Completed
            </button>
          </>
        )}
      </div>
    </div>
  );
}
