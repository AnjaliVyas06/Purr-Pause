import { Disc3, Headphones, Pause, Play, Volume2 } from "lucide-react";

export default function MusicPlayer({ volume, onVolumeChange, isPlaying, isLoading, error, onToggle }) {
  return (
    <section className="music-player" aria-label="Lo-fi music player">
      <div className={`record-art ${isPlaying ? "record-spinning" : ""}`} aria-hidden="true">
        <Disc3 size={43} strokeWidth={1.15} />
        <span className="record-center" />
      </div>
      <div className="track-info">
        <span className="track-kicker"><Headphones size={12} /> MUSIC CORNER</span>
        <strong>Windowlight</strong>
        <span className="track-artist">An original Purr &amp; Pause lo-fi loop</span>
        {error && <span className="music-error" role="alert">{error}</span>}
      </div>
      <button
        type="button"
        className={`player-toggle ${isPlaying ? "is-playing" : ""}`}
        onClick={onToggle}
        aria-label={isPlaying ? "Pause music" : "Play music"}
        aria-pressed={isPlaying}
        title={isPlaying ? "Pause music" : "Play music"}
      >
        {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        <span>{isLoading ? "Loading" : isPlaying ? "Pause" : "Play"}</span>
      </button>
      <label className="player-volume">
        <Volume2 size={15} aria-hidden="true" />
        <input aria-label="Music volume" type="range" min="0" max="100" value={volume} onChange={(event) => onVolumeChange(Number(event.target.value))} />
      </label>
      <span className="music-track-note">Original instrumental · loops gently</span>
    </section>
  );
}
