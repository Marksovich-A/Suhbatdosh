// Bir necha sahifada ishlatiladigan kichik komponentlar.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import platform from "../lib/platform";
import { LEVELS } from "../lib/levels";
import { useStore, actions } from "../lib/store";
import Icon from "./Icon";
import Sticker from "./Sticker";

export const useFeatures = () => useSyncExternalStore(platform.subscribe, platform.features);

// Matndagi `kod` bo'laklarini <code> qiladi
export function Rich({ text }) {
  return text.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));
}

export function Code({ children }) {
  return (
    <pre className="code">
      <code>{children}</code>
    </pre>
  );
}

export function Pills({ label, options, value, onChange, className = "" }) {
  return (
    <div className={`pills ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="pill"
          style={option.color ? { "--lv": option.color } : undefined}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function LevelPills() {
  const { state, update } = useStore();
  return (
    <Pills
      label="Daraja"
      className="level-pills"
      value={state.settings.level}
      onChange={(level) => update(actions.settings, { level })}
      options={LEVELS.map((l) => ({ value: l.id, label: l.name, color: l.color }))}
    />
  );
}

export function Progress({ value, max, label, color }) {
  const percent = max ? Math.round((Math.min(value, max) / max) * 100) : 0;
  return (
    <div className="progress" style={color ? { "--lv": color } : undefined}>
      <div className="progress-text">
        <span>{label}</span>
        <span>
          {value} / {max}
        </span>
      </div>
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function Ring({ ratio, children, size = 160 }) {
  const radius = 52;
  const length = 2 * Math.PI * radius;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} className="ring-track" />
        <circle cx="60" cy="60" r={radius} className="ring-value" strokeDasharray={`${length * ratio} ${length}`} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

// window.confirm o'rniga sahifa ichidagi tasdiqlash oynasi
export function Confirm({ open, title, text, action, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" onClose={onCancel}>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="row end">
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Bekor qilish
        </button>
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          {action}
        </button>
      </div>
    </dialog>
  );
}

const CONFETTI = ["#3fd9c8", "#ffc247", "#93acff", "#ff7d6b", "#f5f7ff"];

export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 70 }, (_, i) => ({
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 1.8 + Math.random() * 1.4,
      drift: (Math.random() - 0.5) * 180,
      color: CONFETTI[i % CONFETTI.length],
      round: i % 3 === 0,
    })),
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            "--drift": `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

export function CopyButton({ text, label = "Nusxalash" }) {
  const [status, setStatus] = useState("");
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.append(area);
      area.select();
      ok = document.execCommand("copy");
      area.remove();
    }
    setStatus(ok ? "Nusxalandi" : "Matnni belgilab nusxalang");
    setTimeout(() => setStatus(""), 2500);
  };
  return (
    <button type="button" className="btn btn-outline btn-small" onClick={copy}>
      <Icon name={status === "Nusxalandi" ? "check" : "copy"} size={18} />
      <span aria-live="polite">{status || label}</span>
    </button>
  );
}

export function SpeakButton({ text }) {
  const { state } = useStore();
  const features = useFeatures();
  const [error, setError] = useState(false);
  const run = useRef(0);
  useEffect(
    () => () => {
      // Savol almashsa, oldingi o'qishdan kelgan xato ko'rsatilmaydi
      run.current += 1;
      setError(false);
      platform.stopSpeaking();
    },
    [text],
  );
  if (!features.speak) return null;
  const speak = () => {
    run.current += 1;
    const id = run.current;
    setError(false);
    platform.speak(text.replaceAll("`", ""), state.settings.lang).catch(() => {
      if (id === run.current) setError(true);
    });
  };
  return (
    <button type="button" className="btn btn-outline btn-small" onClick={speak}>
      <Icon name="speaker" size={18} />
      {error ? "Ovoz ishlamadi" : "Eshitish"}
    </button>
  );
}

export function Loading() {
  return (
    <div className="empty" role="status">
      <Sticker name="star" size={64} className="spin" />
      <p>Yuklanmoqda…</p>
    </div>
  );
}

export function LoadError({ retry }) {
  return (
    <div className="empty">
      <Sticker name="coffee" size={64} />
      <p>Savollar bazasi yuklanmadi. Internetni tekshirib, qayta urinib ko'ring.</p>
      <button type="button" className="btn btn-primary" onClick={retry}>
        Qayta yuklash
      </button>
    </div>
  );
}
