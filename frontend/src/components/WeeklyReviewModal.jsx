export default function WeeklyReviewModal({
  isOpen,
  state,
  todayPct,
  onClose,
  onExportJson,
  onExportMarkdown,
  onPrint
}) {
  if (!isOpen) return null;

  const totalFocus = state.tasks.reduce((sum, t) => sum + (t.focusMins || 0), 0);
  const habitsDone = state.tasks.filter((t) => t.set === 'habit' && t.completed).length;
  const habitsTotal = state.tasks.filter((t) => t.set === 'habit').length;
  const repeatedMiss = state.tasks.filter((t) => t.set === 'not_completed' && t.missedCount >= 3);
  const days = [...state.history, { day: 'Today', pct: todayPct }];

  return (
    <div className="modal-backdrop">
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2>📊 Weekly Review & Insights</h2>
          <button type="button" className="close-x" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="weekly-stats-grid">
            <div className="weekly-stat-box"><strong>{todayPct}%</strong><span>Today's Rate</span></div>
            <div className="weekly-stat-box"><strong>{state.streak}d</strong><span>Current Streak</span></div>
            <div className="weekly-stat-box"><strong>{totalFocus}m</strong><span>Study/Work Focus</span></div>
            <div className="weekly-stat-box"><strong>{habitsDone}/{habitsTotal}</strong><span>Habits Today</span></div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.9rem', marginBottom: 8 }}>7-Day Consistency Heatmap</h3>
            <div className="heatmap-row">
              {days.map((d) => {
                const cls = d.pct >= 80 ? 'heat-high' : d.pct >= 60 ? 'heat-mid' : 'heat-low';
                return (
                  <div key={d.day} className={`heat-cell ${cls}`}>
                    <div>{d.day}</div>
                    <div>{d.pct}%</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="insight-box">
            <strong>Not-Completed Insight: </strong>
            {repeatedMiss.length
              ? `"${repeatedMiss[0].title}" has been missed ${repeatedMiss[0].missedCount} times. Consider scheduling a specific time or dropping it.`
              : 'No chronic missed tasks this week — great momentum!'}
          </div>

          <div>
            <h3 style={{ fontSize: '0.9rem', marginBottom: 4 }}>Latest End-of-Day Note</h3>
            <p className="muted">{state.eodNote || 'No note written yet for today.'}</p>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-soft" onClick={onExportMarkdown}>📄 Export Markdown</button>
          <button type="button" className="btn btn-soft" onClick={onPrint}>🖨️ Print Daily Sheet</button>
          <button type="button" className="btn btn-primary" onClick={onExportJson}>💾 Export JSON Backup</button>
        </div>
      </div>
    </div>
  );
}
