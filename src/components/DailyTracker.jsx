import { CalendarDays, Clock3, Coffee } from "lucide-react";
import { formatDuration } from "../utils/studyTime.js";

export default function DailyTracker({ records, totalMs, dateKey }) {
  const sessionTotal = records.reduce((sum, record) => sum + record.durationMs, 0);

  return (
    <section className="daily-card card-shell">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><CalendarDays size={14} /> YOUR LITTLE WINS</div>
          <h2>Today at the café</h2>
        </div>
        <span className="date-chip">{new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(`${dateKey}T12:00:00`))}</span>
      </div>

      <div className="daily-total">
        <div className="total-icon"><Clock3 size={19} /></div>
        <div>
          <span className="metric-label">Total study time</span>
          <strong>{formatDuration(totalMs)}</strong>
        </div>
      </div>

      <div className="sessions-count">
        <div className="count-copy"><span>Sessions completed</span><strong>{records.length}</strong></div>
        <div className="count-icon"><Coffee size={17} /></div>
      </div>

      <div className="rhythm-header">
        <span>Today's study rhythm</span>
        <span>{records.length ? `${records.length} ${records.length === 1 ? "session" : "sessions"}` : "A fresh page"}</span>
      </div>
      {records.length > 0 ? (
        <div className="rhythm-track" role="img" aria-label={`Today's study sessions total ${formatDuration(sessionTotal)}`}>
          {records.map((record, index) => (
            <span
              className={`rhythm-segment rhythm-${index % 4}`}
              key={record.id}
              style={{ width: `${Math.max((record.durationMs / sessionTotal) * 100, 2)}%` }}
              title={`Session ${index + 1}: ${formatDuration(record.durationMs)}`}
            />
          ))}
        </div>
      ) : (
        <div className="rhythm-empty"><span className="empty-cat">☁</span><span>Your first little win is waiting.</span></div>
      )}

      <div className="session-list-heading"><span>Today's sessions</span><span>{records.length}</span></div>
      {records.length ? (
        <ul className="daily-session-list">
          {records.slice().reverse().map((record, index) => (
            <li key={record.id}>
              <span className="session-number">{String(records.length - index).padStart(2, "0")}</span>
              <span className="session-name">Study session</span>
              <strong>{formatDuration(record.durationMs)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-session-copy">Your saved sessions will curl up here.</p>
      )}
    </section>
  );
}
