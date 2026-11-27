import { CalendarRange, ChevronDown, ChevronUp, History } from "lucide-react";
import { useState } from "react";
import { formatDateLabel, formatDuration, getMonthStart, getWeekStart, isDateInRange, sumDurations } from "../utils/studyTime.js";

export default function StudyHistory({ records, showStats = true }) {
  const [expandedDate, setExpandedDate] = useState(null);
  const today = new Date();
  const weekStart = getWeekStart(today);
  const monthStart = getMonthStart(today);
  const weekRecords = records.filter((record) => isDateInRange(record.date, weekStart, today));
  const monthRecords = records.filter((record) => isDateInRange(record.date, monthStart, today));
  const totalMs = sumDurations(records);
  const weekDayTotals = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { key, label: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date), total: sumDurations(records.filter((record) => record.date === key)) };
  });
  const maxDayTotal = Math.max(...weekDayTotals.map((day) => day.total), 1);
  const grouped = records.reduce((groups, record) => {
    (groups[record.date] ||= []).push(record);
    return groups;
  }, {});
  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <section className="history-card card-shell">
      <div className="history-top">
        <div className="section-heading history-title">
          <div className="history-icon"><History size={19} /></div>
          <div>
            <div className="eyebrow">YOUR JOURNEY</div>
            <h2>Study history</h2>
          </div>
        </div>
        <div className="summary-pills">
          <div className="summary-pill">
            <span><CalendarRange size={14} /> This week</span>
            <strong>{formatDuration(sumDurations(weekRecords))}</strong>
          </div>
          <div className="summary-pill">
            <span><CalendarRange size={14} /> This month</span>
            <strong>{formatDuration(sumDurations(monthRecords))}</strong>
          </div>
        </div>
        {showStats && (
          <div className="history-stats">
            <div className="lifetime-stat"><span className="page-kicker">ALL-TIME STUDY TIME</span><strong>{formatDuration(totalMs)}</strong><small>{records.length} {records.length === 1 ? "session saved" : "sessions saved"}</small></div>
            <div className="weekly-chart" aria-label="Study time by day this week">
              <div className="weekly-chart-heading"><span>This week's rhythm</span><strong>{formatDuration(sumDurations(weekRecords))}</strong></div>
              <div className="weekly-bars">
                {weekDayTotals.map((day) => (
                  <div className="weekly-bar-column" key={day.key} title={`${day.label}: ${formatDuration(day.total)}`}>
                    <span className="weekly-bar-value">{day.total > 0 ? formatDuration(day.total) : ""}</span>
                    <div className="weekly-bar-track"><span style={{ height: `${day.total ? Math.max((day.total / maxDayTotal) * 100, 8) : 0}%` }} /></div>
                    <small>{day.label}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {dates.length ? (
        <div className="history-list">
          {dates.map((date) => {
            const dayRecords = grouped[date];
            const isExpanded = expandedDate === date;
            return (
              <div className="history-day" key={date}>
                <button className="history-day-button" onClick={() => setExpandedDate(isExpanded ? null : date)} aria-expanded={isExpanded}>
                  <span className="history-date-mark"><span className="history-date-dot" /></span>
                  <span className="history-day-name">{formatDateLabel(date)}<small>{date}</small></span>
                  <span className="history-day-count">{dayRecords.length} {dayRecords.length === 1 ? "session" : "sessions"}</span>
                  <strong className="history-day-total">{formatDuration(sumDurations(dayRecords))}</strong>
                  {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>
                {isExpanded && (
                  <ul className="history-session-items">
                    {dayRecords.map((record, index) => (
                      <li key={record.id}>
                        <span>Session {index + 1}</span>
                        <span>{new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(record.startedAt))}</span>
                        <strong>{formatDuration(record.durationMs)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="history-empty">
          <span className="history-empty-art" aria-hidden="true">📖</span>
          <div><strong>Your story starts with one session.</strong><p>Saved study time will show up here, neatly tucked away by day.</p></div>
        </div>
      )}
    </section>
  );
}
