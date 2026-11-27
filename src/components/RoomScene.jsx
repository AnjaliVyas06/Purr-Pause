import { CloudRain, Moon, Music2, Sun, Volume2, VolumeX } from "lucide-react";

const atmospheres = {
  rain: { label: "Rainy night", icon: CloudRain, caption: "rain against the window" },
  city: { label: "Midnight city", icon: Moon, caption: "the city is still awake" },
  bedroom: { label: "Cozy bedroom", icon: Moon, caption: "a little room to dream" },
  sunset: { label: "Sunset window", icon: Sun, caption: "the last light of day" },
};

export default function RoomScene({ environment, isPlaying, onToggleMusic }) {
  const scene = atmospheres[environment] ?? atmospheres.rain;
  const SceneIcon = scene.icon;
  const MusicIcon = isPlaying ? Volume2 : VolumeX;

  return (
    <section className={`room-scene environment-${environment}`} aria-label={`${scene.label} study room`}>
      <img
        className="room-scene-art"
        src="/images/purr-pasue-lofi-room.jpg"
        alt="A cozy lo-fi bedroom study scene with a rainy city window, warm desk lamp, laptop, books, headphones, coffee, and a sleeping cat."
      />
      <div className="room-scene-shade" aria-hidden="true" />
      <div className="room-scene-caption"><SceneIcon size={13} /> {scene.caption}</div>
      <div className="room-scene-controls">
        <span className="scene-label"><Music2 size={12} /> YOUR LITTLE LO-FI CORNER</span>
        <button
          type="button"
          className={`room-music-toggle ${isPlaying ? "is-playing" : ""}`}
          onClick={onToggleMusic}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? "Mute room music" : "Play room music"}
          title={isPlaying ? "Pause the room music" : "Play the room music"}
        >
          <MusicIcon size={14} />
          <span>{isPlaying ? "Music on" : "Music off"}</span>
        </button>
      </div>
    </section>
  );
}
