import { useState } from "react";
import Sticker from "../components/Sticker";
import { LevelPills, Pills, useFeatures } from "../components/ui";
import platform from "../lib/platform";
import { loadJson } from "../lib/data";
import { SECTIONS, levelById } from "../lib/levels";
import { pickInterview } from "../lib/quiz";
import { actions, multiplier, streakInfo, useStore } from "../lib/store";
import TextTalk from "./interview/TextTalk";
import VoiceTalk from "./interview/VoiceTalk";
import Summary from "./interview/Summary";

const KINDS = [
  { value: "text", label: "Savol-javob" },
  { value: "voice", label: "Jonli ovozli suhbat" },
];

const average = (list) => Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10;

function NoLive() {
  return (
    <div className="note">
      <p>
        <strong>Jonli ovozli suhbat o'zingizning saytingizda ishlaydi.</strong> Bu sahifada mikrofon oqimi va tashqi
        serverlar bloklangan, Gemini kaliti esa faqat serverda turishi kerak.
      </p>
      <ol>
        <li>Manba kod arxivini oching va GitHub'ga joylang.</li>
        <li>Vercel'da loyihani import qiling.</li>
        <li>
          Google AI Studio'dan kalit olib, Vercel sozlamalariga <code>GEMINI_API_KEY</code> nomi bilan qo'shing.
        </li>
      </ol>
      <p>Hozircha "Savol-javob" rejimida mashq qiling: javobni yozishingiz yoki aytib berishingiz mumkin.</p>
    </div>
  );
}

function Setup({ onStart }) {
  const { state, update } = useStore();
  const features = useFeatures();
  const level = levelById[state.settings.level] ?? levelById.junior;
  const [kind, setKind] = useState("text");
  const [part, setPart] = useState("full");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const recent = state.interviews.filter((t) => t.level === level.id).slice(-3).reverse();

  const startText = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await loadJson(`learn-${level.id}`);
      const asked = new Set(state.interviews.slice(-3).flatMap((t) => (t.answers ?? []).map((a) => a.q)));
      onStart({ kind: "text", level: level.id, part, questions: pickInterview(data.items, part, asked), startedAt: Date.now() });
    } catch {
      setError("Savollar yuklanmadi. Internetni tekshirib, qayta urinib ko'ring.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Suhbat</h1>
          <p className="muted">Haqiqiy suhbatdagidek savol beriladi, javobingiz baholanadi va tushuntiriladi.</p>
        </div>
        <Sticker name="chat" size={84} tilt={8} />
      </header>
      <LevelPills />
      <section className="panel setup">
        <div className="field">
          <span>Qanday mashq qilasiz</span>
          <Pills label="Suhbat turi" options={KINDS} value={kind} onChange={setKind} />
        </div>
        {kind === "text" ? (
          <>
            <label className="field">
              <span>Suhbat qismi</span>
              <select id="talk-part" className="input" value={part} onChange={(e) => setPart(e.target.value)}>
                <option value="full">To'liq suhbat: 5 qism, 10 savol</option>
                {SECTIONS.map((s) => (
                  <option key={s} value={s}>
                    {level.sections[s]}: 5 savol
                  </option>
                ))}
              </select>
            </label>
            <p className="muted">
              {features.dictate ? "Javobni yozasiz yoki mikrofonga aytasiz. " : "Javobni yozasiz. "}
              {features.ai
                ? `Baholashni ${platform.aiName} bajaradi.`
                : "Baho asosiy tushunchalar qamroviga qarab hisoblanadi."}
            </p>
            {error && <p className="note bad">{error}</p>}
            <button type="button" className="btn btn-primary btn-wide" onClick={startText} disabled={busy}>
              {busy ? "Tayyorlanmoqda…" : "Suhbatni boshlash"}
            </button>
          </>
        ) : platform.live ? (
          <>
            <div className="field">
              <span>Suhbat tili</span>
              <Pills
                label="Suhbat tili"
                value={state.settings.lang}
                onChange={(lang) => update(actions.settings, { lang })}
                options={[
                  { value: "uz-UZ", label: "O'zbekcha" },
                  { value: "en-US", label: "Inglizcha" },
                ]}
              />
            </div>
            <p className="muted">
              Gemini savol beradi, siz ovoz bilan javob berasiz, u esa darhol tushuntirib boradi. Suhbat taxminan 10
              daqiqagacha davom etadi. Quloqchin ishlatsangiz yaxshi bo'ladi.
            </p>
            <button type="button" className="btn btn-primary btn-wide" onClick={() => onStart({ kind: "voice", level: level.id, startedAt: Date.now() })}>
              Ovozli suhbatni boshlash
            </button>
          </>
        ) : (
          <NoLive />
        )}
      </section>
      {recent.length > 0 && (
        <section className="panel">
          <h2>So'nggi suhbatlaringiz</h2>
          <ul className="history">
            {recent.map((t) => (
              <li key={t.id}>
                <span className="mark">{t.overall}</span>
                <span>
                  {t.mode === "voice" ? "Ovozli suhbat" : t.part === "full" ? "To'liq suhbat" : level.sections[t.part]}
                  <small>{new Date(t.at).toLocaleDateString("en-GB")}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function Interview() {
  const { state, update } = useStore();
  const [talk, setTalk] = useState(null);
  const [summary, setSummary] = useState(null);

  const save = (record) => {
    update(actions.addInterview, record);
    setSummary(record);
    setTalk(null);
    window.scrollTo(0, 0);
  };

  const mult = () => multiplier(streakInfo(state.visits).current);

  const finishText = (results) => {
    if (!results.length) {
      setTalk(null);
      return;
    }
    const level = levelById[talk.level];
    const parts = SECTIONS.filter((s) => results.some((r) => r.section === s)).map((s) => ({
      key: s,
      name: level.sections[s],
      score: average(results.filter((r) => r.section === s).map((r) => r.score)),
    }));
    save({
      id: `i${talk.startedAt}`,
      at: Date.now(),
      level: talk.level,
      mode: "text",
      part: talk.part,
      overall: average(results.map((r) => r.score)),
      parts,
      answers: results.map((r) => ({ q: r.question, a: r.answer.slice(0, 300), score: r.score })),
      xp: Math.round(results.reduce((sum, r) => sum + r.score, 0) * 2 * mult()),
    });
  };

  const finishVoice = (result) => {
    const clamp = (n) => Math.max(0, Math.min(10, Math.round((Number(n) || 0) * 10) / 10));
    save({
      id: `i${talk.startedAt}`,
      at: Date.now(),
      level: talk.level,
      mode: "voice",
      part: "full",
      overall: clamp(result.overall),
      parts: (Array.isArray(result.parts) ? result.parts : []).slice(0, 8).map((p) => ({ name: String(p.name).slice(0, 60), score: clamp(p.score) })),
      advice: String(result.recommendations ?? "").slice(0, 800),
      xp: Math.round(clamp(result.overall) * 10 * mult()),
    });
  };

  if (talk?.kind === "text") return <TextTalk key={talk.startedAt} talk={talk} onFinish={finishText} />;
  if (talk?.kind === "voice") return <VoiceTalk key={talk.startedAt} talk={talk} onFinish={finishVoice} onExit={() => setTalk(null)} />;
  if (summary) return <Summary record={summary} onClose={() => setSummary(null)} />;
  return <Setup onStart={setTalk} />;
}
