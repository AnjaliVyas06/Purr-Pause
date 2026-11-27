import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Cat, Headphones, History, Home, Settings } from "lucide-react";
import DailyTracker from "./components/DailyTracker.jsx";
import MusicPlayer from "./components/MusicPlayer.jsx";
import RoomScene from "./components/RoomScene.jsx";
import SettingsPanel from "./components/SettingsPanel.jsx";
import StudyHistory from "./components/StudyHistory.jsx";
import TimerCard from "./components/TimerCard.jsx";
import { getLocalDateKey, RECORDS_KEY, TIMER_KEY } from "./utils/studyTime.js";

const PREFERENCES_KEY = "purr-pause-preferences";
const DEFAULT_PREFERENCES = { environment: "rain", soundEffects: false, volume: 35 };

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

function validPreferences(saved) {
  if (!saved || typeof saved !== "object") return DEFAULT_PREFERENCES;
  return {
    environment: ["rain", "city", "bedroom", "sunset"].includes(saved.environment) ? saved.environment : DEFAULT_PREFERENCES.environment,
    soundEffects: typeof saved.soundEffects === "boolean" ? saved.soundEffects : DEFAULT_PREFERENCES.soundEffects,
    volume: Number.isFinite(saved.volume) ? Math.min(100, Math.max(0, saved.volume)) : DEFAULT_PREFERENCES.volume,
  };
}

function playSoftChime(enabled) {
  if (!enabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.12);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.28);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.3);
    oscillator.addEventListener("ended", () => context.close(), { once: true });
  } catch (error) {
    console.warn("The optional interface chime could not be played.", error);
  }
}

function Header() {
  const { pathname } = useLocation();
  return (
    <header className="site-header">
      <NavLink className="brand" to="/" aria-label="Purr and Pause home">
        <span className="brand-mark"><Cat size={21} strokeWidth={2} /></span>
        <span>Purr <i>&amp;</i> Pause<small>YOUR LITTLE LO-FI STUDY CORNER</small></span>
      </NavLink>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Home size={15} /> Room</NavLink>
        <NavLink to="/history" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><History size={15} /> History</NavLink>
        <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}><Settings size={15} /> Settings</NavLink>
      </nav>
      <div className="header-note"><span className="open-indicator" /> {pathname === "/settings" ? "Make yourself at home" : "Find your quiet"}</div>
    </header>
  );
}

function App() {
  const [records, setRecords] = useState(() => {
    const saved = readStorage(RECORDS_KEY, []);
    return Array.isArray(saved) ? saved.filter((record) =>
      record && typeof record.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(record.date) &&
      Number.isFinite(record.durationMs) && record.durationMs > 0 && Number.isFinite(record.startedAt)
    ) : [];
  });
  const [timer, setTimer] = useState(() => {
    const saved = readStorage(TIMER_KEY, { elapsedMs: 0, startedAt: null });
    if (!saved || !Number.isFinite(saved.elapsedMs) || saved.elapsedMs < 0 ||
      (saved.startedAt !== null && !Number.isFinite(saved.startedAt))) {
      return { elapsedMs: 0, startedAt: null };
    }
    return saved;
  });
  const [preferences, setPreferences] = useState(() => validPreferences(readStorage(PREFERENCES_KEY, DEFAULT_PREFERENCES)));
  const [now, setNow] = useState(Date.now());
  const [storageError, setStorageError] = useState("");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicLoading, setMusicLoading] = useState(false);
  const [musicError, setMusicError] = useState("");
  const audioRef = useRef(null);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    const handlePlaying = () => {
      setMusicPlaying(true);
      setMusicLoading(false);
      setMusicError("");
    };
    const handlePause = () => {
      setMusicPlaying(false);
      setMusicLoading(false);
    };
    const handleCanPlay = () => setMusicLoading(false);
    const handleError = () => {
      setMusicPlaying(false);
      setMusicLoading(false);
      setMusicError("The study loop could not be loaded. Please try again.");
    };
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("error", handleError);
    return () => {
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("error", handleError);
      audio.pause();
    };
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = preferences.volume / 100;
  }, [preferences.volume]);

  useEffect(() => {
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
      localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
      setStorageError("");
    } catch (error) {
      console.error("Unable to save study data or preferences to localStorage.", error);
      setStorageError("Your browser couldn't save this change. Check that local storage is available.");
    }
  }, [records, timer, preferences]);

  const elapsedMs = useMemo(
    () => timer.elapsedMs + (timer.startedAt === null ? 0 : Math.max(0, now - timer.startedAt)),
    [timer, now],
  );
  const todayKey = getLocalDateKey(new Date(now));
  const todayRecords = useMemo(() => records.filter((record) => record.date === todayKey), [records, todayKey]);
  const todayTotalMs = todayRecords.reduce((sum, record) => sum + record.durationMs, 0);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setMusicError("");
    setMusicLoading(true);
    audio.volume = preferences.volume / 100;
    try {
      await audio.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      setMusicLoading(false);
      setMusicPlaying(false);
      setMusicError(
        error.name === "NotAllowedError"
          ? "Your browser blocked playback. Press Play again to allow the music."
          : "The study loop could not be played. Please try again.",
      );
    }
  };

  const startTimer = () => {
    if (timer.startedAt !== null) return;
    playSoftChime(preferences.soundEffects);
    setTimer((current) => ({ ...current, startedAt: Date.now() }));
  };
  const pauseTimer = () => {
    playSoftChime(preferences.soundEffects);
    setTimer((current) => ({
      elapsedMs: current.elapsedMs + (current.startedAt === null ? 0 : Math.max(0, Date.now() - current.startedAt)),
      startedAt: null,
    }));
  };
  const resetTimer = () => {
    playSoftChime(preferences.soundEffects);
    setTimer({ elapsedMs: 0, startedAt: null });
  };
  const saveSession = () => {
    const endedAt = Date.now();
    const durationMs = timer.elapsedMs + (timer.startedAt === null ? 0 : Math.max(0, endedAt - timer.startedAt));
    if (durationMs <= 0) return;
    playSoftChime(preferences.soundEffects);
    const startedAt = endedAt - durationMs;
    setRecords((current) => [...current, {
      id: `${startedAt}-${Math.random().toString(36).slice(2, 8)}`,
      date: getLocalDateKey(new Date(startedAt)),
      durationMs,
      startedAt,
      endedAt,
    }]);
    setTimer({ elapsedMs: 0, startedAt: null });
  };

  return (
    <div className={`app-shell environment-${preferences.environment}`}>
      <div className="ambient-glow glow-left" aria-hidden="true" />
      <div className="ambient-glow glow-right" aria-hidden="true" />
      <div className="page-wrap">
        <audio ref={audioRef} src="/audio/windowlight-study-loop.wav" preload="none" loop aria-hidden="true" tabIndex={-1} />
        <Header />
        {storageError && <p className="storage-warning" role="alert">{storageError}</p>}
        <Routes>
          <Route path="/" element={
            <main>
              <section className="welcome-row">
                <div>
                  <p className="welcome-kicker"><span className="kicker-star"></span> A MOMENT OF QUIET, JUST FOR YOU</p>
                  <h1>Little<br className="welcome-break" /> <em>Dreamer</em></h1>
                  <p className="welcome-subtitle">Let the rain fall. Mochi will keep you company.</p>
                </div>
                <div className="welcome-chip"><span className="welcome-chip-moon">☾</span><span>Take it at<br /><strong>your own pace</strong></span></div>
              </section>

              <RoomScene environment={preferences.environment} isPlaying={musicPlaying} onToggleMusic={toggleMusic} />

              <div className="dashboard-grid">
                <TimerCard
                  elapsedMs={elapsedMs}
                  isRunning={timer.startedAt !== null}
                  onStart={startTimer}
                  onPause={pauseTimer}
                  onReset={resetTimer}
                  onSave={saveSession}
                  messageIndex={Math.floor(now / 18000)}
                />
                <DailyTracker records={todayRecords} totalMs={todayTotalMs} dateKey={todayKey} />
              </div>

              <MusicPlayer
                volume={preferences.volume}
                onVolumeChange={(volume) => setPreferences((current) => ({ ...current, volume }))}
                isPlaying={musicPlaying}
                isLoading={musicLoading}
                error={musicError}
                onToggle={toggleMusic}
              />
            </main>
          } />
          <Route path="/history" element={
            <main className="subpage">
              <div className="subpage-heading">
                <span className="page-kicker">EVERY LITTLE STEP COUNTS</span>
                <h1>Your study story</h1>
                <p>A gentle look back at the time you've made for yourself.</p>
              </div>
              <StudyHistory records={records} />
            </main>
          } />
          <Route path="/settings" element={
            <main className="subpage">
              <SettingsPanel
                preferences={preferences}
                onChange={setPreferences}
                onReset={() => setPreferences(DEFAULT_PREFERENCES)}
              />
            </main>
          } />
        </Routes>
        <footer className="site-footer">
          <span>Purr &amp; Pause</span><span className="footer-divider">·</span><span>Find your rhythm. Enjoy the quiet.</span>
          <span className="footer-headphones"><Headphones size={13} /></span>
        </footer>
      </div>
    </div>
  );
}

export default App;
