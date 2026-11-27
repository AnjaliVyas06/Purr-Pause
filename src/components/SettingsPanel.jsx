import { Check, CloudRain, Moon, RotateCcw, Sun, Volume2 } from "lucide-react";

const environments = [
  { id: "rain", name: "Rainy Night", detail: "Soft rain & city lights", icon: CloudRain },
  { id: "city", name: "Midnight City", detail: "A quiet skyline glow", icon: Moon },
  { id: "bedroom", name: "Cozy Bedroom", detail: "Warm lamp, softer night", icon: Moon },
  { id: "sunset", name: "Sunset Window", detail: "A gentle evening sky", icon: Sun },
];

export default function SettingsPanel({ preferences, onChange, onReset }) {
  return (
    <section className="settings-panel">
      <div className="settings-intro">
        <span className="page-kicker">MAKE YOURSELF AT HOME</span>
        <h1>Your quiet settings</h1>
        <p>Little touches to make this room feel like yours.</p>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading"><div><span className="page-kicker">01 / ATMOSPHERE</span><h2>Choose your room</h2></div></div>
        <div className="environment-options">
          {environments.map(({ id, name, detail, icon: Icon }) => (
            <button type="button" key={id} className={`environment-option ${preferences.environment === id ? "selected" : ""}`} onClick={() => onChange({ ...preferences, environment: id })} aria-pressed={preferences.environment === id}>
              <span className={`environment-swatch swatch-${id}`}><Icon size={19} /></span>
              <span className="environment-copy"><strong>{name}</strong><small>{detail}</small></span>
              {preferences.environment === id && <Check size={17} className="selected-check" />}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-section sound-settings">
        <div className="settings-section-heading"><div><span className="page-kicker">02 / SOUND</span><h2>Keep it gentle</h2></div></div>
        <label className="setting-row">
          <span className="setting-symbol"><Volume2 size={18} /></span>
          <span className="setting-copy"><strong>Soft interface sounds</strong><small>A quiet chime when you start or save a session</small></span>
          <input className="toggle-input" type="checkbox" checked={preferences.soundEffects} onChange={(event) => onChange({ ...preferences, soundEffects: event.target.checked })} />
        </label>
        <label className="volume-setting">
          <span className="setting-copy"><strong>Ambient music volume</strong><small>Adjust the original Windowlight study loop</small></span>
          <span className="volume-control"><Volume2 size={15} /><input type="range" min="0" max="100" value={preferences.volume} onChange={(event) => onChange({ ...preferences, volume: Number(event.target.value) })} /><span>{preferences.volume}%</span></span>
        </label>
      </div>

      <div className="settings-footer">
        <p>Your study sessions are safe. Resetting preferences won't change your history.</p>
        <button className="button settings-reset" onClick={onReset}><RotateCcw size={15} /> Reset preferences</button>
      </div>
    </section>
  );
}
