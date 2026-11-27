import { BookOpen, Check, Coffee, Pause, Play, RotateCcw } from "lucide-react";
import { formatClock } from "../utils/studyTime.js";

const messages = {
  ready: ["Hey, you're back!", "Let's make today count.", "I'll keep you company."],
  running: ["You're doing purr-fectly.", "One little step at a time.", "I've got the quiet covered."],
  paused: ["A little pause is okay.", "Stretch your paws, human.", "Ready when you are."],
};

export default function TimerCard({ elapsedMs, isRunning, onStart, onPause, onReset, onSave, messageIndex = 0 }) {
  const status = isRunning ? "running" : elapsedMs > 0 ? "paused" : "ready";
  const message = messages[status][messageIndex % messages[status].length];

  return (
    <section className="timer-card card-shell" aria-label="Study stopwatch">
      <div className="timer-card-top">
        <div className="eyebrow"><span className="eyebrow-dot" /> YOUR STUDY SPACE</div>
        <div className={`timer-status ${isRunning ? "is-live" : ""}`}>
          <span className="status-dot" />{isRunning ? "In the zone" : elapsedMs > 0 ? "Paused" : "Ready when you are"}
        </div>
      </div>

      <div className="timer-heading">
        <p className="overline">A little time for yourself</p>
        <h1>Settle in &amp; focus</h1>
      </div>

      <div className="timer-display" role="timer" aria-label={`Elapsed time ${formatClock(elapsedMs).replaceAll(" : ", " ")}`}>
        {formatClock(elapsedMs).split(" : ").map((part, index) => (
          <span className="time-part" key={index}>
            {index > 0 && <span className="time-separator">:</span>}
            <span>{part}</span>
          </span>
        ))}
      </div>
      <p className="timer-caption">{isRunning ? "Your time is being gently kept." : "No rush. Your time, your pace."}</p>

      <div className="timer-controls">
        {isRunning ? (
          <button className="button button-primary" onClick={onPause}><Pause size={17} fill="currentColor" /> Pause</button>
        ) : (
          <button className="button button-primary" onClick={onStart}>
            <Play size={17} fill="currentColor" /> {elapsedMs > 0 ? "Resume" : "Start studying"}
          </button>
        )}
        <button className="button button-secondary" onClick={onReset} disabled={elapsedMs === 0} aria-label="Reset current timer">
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      <button className="finish-button" onClick={onSave} disabled={elapsedMs === 0}>
        <Check size={16} /> Finish &amp; save session
      </button>

      <div className="café-note" aria-live="polite">
        <div className="mascot" aria-hidden="true"><span>🐱</span><i>♡</i></div>
        <div className="café-note-copy">
          <span className="café-note-title">Mochi says</span>
          <span className="café-message" key={`${status}-${messageIndex}`}>{message}</span>
        </div>
        <div className="mascot-props" aria-hidden="true"><BookOpen size={19} /><Coffee size={18} /></div>
      </div>
      <span className="timer-decoration decoration-one" aria-hidden="true">✦</span>
      <span className="timer-decoration decoration-two" aria-hidden="true">✿</span>
    </section>
  );
}
