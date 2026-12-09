import { useState } from "react";
import { Confirm, LevelPills, Pills } from "../components/ui";
import platform from "../lib/platform";
import { actions, useStore } from "../lib/store";

const ACCESS_KEY = "suhbatdosh:access";
const VOICES = ["Kore", "Puck", "Charon", "Aoede", "Fenrir", "Leda"];

const readAccess = () => {
  try {
    return localStorage.getItem(ACCESS_KEY) || "";
  } catch {
    return "";
  }
};

export default function Settings({ theme, onTheme }) {
  const { state, update } = useStore();
  const [access, setAccess] = useState(readAccess);
  const [confirm, setConfirm] = useState(false);
  const [cleared, setCleared] = useState(false);
  const set = (patch) => update(actions.settings, patch);

  const saveAccess = (value) => {
    setAccess(value);
    try {
      localStorage.setItem(ACCESS_KEY, value);
    } catch {
      // saqlash bloklangan
    }
  };

  return (
    <>
      <header className="page-head">
        <h1>Sozlamalar</h1>
      </header>
      <section className="panel setup">
        <label className="field">
          <span>Ismingiz</span>
          <input id="set-name" className="input" value={state.settings.name} maxLength={30} autoComplete="given-name" onChange={(e) => set({ name: e.target.value })} />
        </label>
        <div className="field">
          <span>Darajangiz</span>
          <LevelPills />
        </div>
        <div className="field">
          <span>Mavzu</span>
          <Pills
            label="Mavzu"
            value={theme}
            onChange={onTheme}
            options={[
              { value: "dark", label: "Tungi" },
              { value: "light", label: "Yorug'" },
            ]}
          />
        </div>
        <div className="field">
          <span>Ovoz va diktovka tili</span>
          <Pills
            label="Ovoz tili"
            value={state.settings.lang}
            onChange={(lang) => set({ lang })}
            options={[
              { value: "uz-UZ", label: "O'zbekcha" },
              { value: "en-US", label: "Inglizcha" },
            ]}
          />
        </div>
        {platform.live && (
          <>
            <label className="field">
              <span>Gemini ovozi</span>
              <select id="set-voice" className="input" value={state.settings.voice} onChange={(e) => set({ voice: e.target.value })}>
                {VOICES.map((voice) => (
                  <option key={voice}>{voice}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Kirish kodi</span>
              <input id="set-access" className="input" type="password" value={access} onChange={(e) => saveAccess(e.target.value)} autoComplete="off" />
              <small className="muted">Faqat serverda ACCESS_CODE o'rnatgan bo'lsangiz kerak. API kalitni bu yerga yozmang.</small>
            </label>
          </>
        )}
      </section>
      <section className="panel">
        <h2>Ma'lumotlar</h2>
        <p className="muted">{platform.storageNote}</p>
        <button type="button" className="btn btn-outline danger" onClick={() => setConfirm(true)}>
          Barcha natijalarni o'chirish
        </button>
        {cleared && <p role="status">Natijalar o'chirildi.</p>}
      </section>
      <Confirm
        open={confirm}
        title="Hamma natijalar o'chirilsinmi?"
        text="Testlar, suhbatlar, kombo va o'rganilgan mavzular o'chadi. Buni ortga qaytarib bo'lmaydi."
        action="O'chirish"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          update(actions.reset);
          setConfirm(false);
          setCleared(true);
        }}
      />
    </>
  );
}
