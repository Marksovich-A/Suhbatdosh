import { useEffect, useState } from "react";
import index from "../data/index.json";
import Sticker from "../components/Sticker";
import { Code, Confetti, Confirm, LevelPills, LoadError, Loading, Pills, Rich, Ring } from "../components/ui";
import { loadJson, useJson } from "../lib/data";
import { testGrade } from "../lib/grade";
import { levelById } from "../lib/levels";
import { pickTest, withOptions } from "../lib/quiz";
import { actions, multiplier, streakInfo, useStore } from "../lib/store";

const MODES = [
  { value: "practice", label: "Mashq" },
  { value: "exam", label: "Imtihon" },
];

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function newSession({ questions, level, mode, topic }) {
  const now = Date.now();
  return {
    questions,
    level,
    mode,
    topic,
    answers: questions.map(() => null),
    current: 0,
    startedAt: now,
    deadline: mode === "exam" ? now + questions.length * 60_000 : null,
  };
}

function Setup({ onStart }) {
  const { state } = useStore();
  const level = levelById[state.settings.level] ?? levelById.junior;
  const info = index[level.id];
  const { data, error, retry } = useJson(`tests-${level.id}`);
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState("practice");
  const chosen = info.topics[topic] ? topic : "";
  const available = chosen ? info.topics[chosen] : info.tests;
  const count = Math.min(20, available);
  const seen = data ? data.filter((q) => state.seen[q.id]).length : 0;
  const recent = state.tests.filter((t) => t.level === level.id).slice(-3).reverse();

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Test</h1>
          <p className="muted">Har safar 20 ta savol. Xato qilganlaringiz keyingi testda qaytib keladi.</p>
        </div>
        <Sticker name="target" size={84} tilt={8} />
      </header>
      <LevelPills />
      <section className="panel setup">
        <label className="field">
          <span>Mavzu</span>
          <select id="test-topic" className="input" value={chosen} onChange={(e) => setTopic(e.target.value)}>
            <option value="">Barcha mavzular ({info.tests})</option>
            {Object.entries(info.topics).map(([name, n]) => (
              <option key={name} value={name}>
                {name} ({n})
              </option>
            ))}
          </select>
        </label>
        <div className="field">
          <span>Rejim</span>
          <Pills label="Rejim" options={MODES} value={mode} onChange={setMode} />
          <p className="muted">
            {mode === "practice"
              ? "Har javobdan keyin to'g'ri variant va izoh ko'rsatiladi."
              : `Vaqt ${count} daqiqa. Javoblar va izohlar faqat oxirida ochiladi.`}
          </p>
        </div>
        {error && <LoadError retry={retry} />}
        {!data && !error && <Loading />}
        {data && (
          <>
            <p className="muted">
              {level.name} bazasida {info.tests} ta savol, siz {seen} tasini ko'rgansiz.
            </p>
            <button type="button" className="btn btn-primary btn-wide" onClick={() => onStart(newSession({ questions: pickTest(data, state.seen, chosen), level: level.id, mode, topic: chosen }))}>
              {count} ta savolni boshlash
            </button>
          </>
        )}
      </section>
      {recent.length > 0 && (
        <section className="panel">
          <h2>So'nggi testlaringiz</h2>
          <ul className="history">
            {recent.map((t) => (
              <li key={t.id}>
                <span className={`mark mark-${t.grade}`}>{t.grade}</span>
                <span>
                  {t.topic || "Barcha mavzular"}
                  <small>{new Date(t.at).toLocaleDateString("en-GB")}</small>
                </span>
                <strong>
                  {t.correct}/{t.total}
                </strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Run({ session, setSession, onFinish }) {
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(null); // "finish" | "quit"
  const { questions, current, answers, mode } = session;
  const question = questions[current];
  const chosen = answers[current];
  const revealed = mode === "practice" && chosen !== null;
  const last = current === questions.length - 1;
  const unanswered = answers.filter((a) => a === null).length;
  const remaining = session.deadline ? Math.max(0, Math.round((session.deadline - now) / 1000)) : null;

  let combo = 0;
  for (let i = revealed ? current : current - 1; i >= 0; i -= 1) {
    if (!questions[i].options[answers[i]]?.correct) break;
    combo += 1;
  }

  const choose = (option) => {
    if (revealed || option >= question.options.length) return;
    setSession((s) => ({ ...s, answers: s.answers.map((a, i) => (i === s.current ? option : a)) }));
  };
  const move = (to) => {
    setSession((s) => ({ ...s, current: to }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const finish = () => {
    if (mode === "exam" && unanswered > 0) setConfirm("finish");
    else onFinish(session);
  };
  const next = () => {
    if (mode === "practice" && chosen === null) return;
    if (last) finish();
    else move(current + 1);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (confirm || event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^[1-4]$/.test(event.key)) choose(Number(event.key) - 1);
      else if (event.key === "Enter" && event.target.tagName !== "BUTTON" && event.target.tagName !== "A") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!session.deadline) return undefined;
    const tick = () => {
      setNow(Date.now());
      if (Date.now() >= session.deadline) onFinish(session);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [session, onFinish]);

  return (
    <section className="quiz">
      <div className="quiz-top">
        <strong>
          {current + 1} / {questions.length}
        </strong>
        <span className="tag">{question.t}</span>
        {remaining !== null && <span className={`timer ${remaining < 60 ? "late" : ""}`}>{clock(remaining)}</span>}
        {mode === "practice" && combo > 1 && (
          <span className="tag-sticker small" key={combo}>
            Kombo ×{combo}
          </span>
        )}
        <button type="button" className="btn btn-small btn-outline quit" onClick={() => setConfirm("quit")}>
          Testni to'xtatish
        </button>
      </div>
      <div className="dots">
        {questions.map((q, i) => {
          const a = answers[i];
          const status = a === null ? "" : mode === "practice" ? (q.options[a].correct ? "right" : "wrong") : "filled";
          return mode === "exam" ? (
            <button key={q.id} type="button" className={`dot ${status} ${i === current ? "here" : ""}`} aria-label={`${i + 1}-savol`} aria-current={i === current} onClick={() => move(i)} />
          ) : (
            <span key={q.id} className={`dot ${status} ${i === current ? "here" : ""}`} />
          );
        })}
      </div>
      <h2 className="question">
        <Rich text={question.q} />
      </h2>
      {question.c && <Code>{question.c}</Code>}
      <ol className="options">
        {question.options.map((option, i) => {
          let status = chosen === i ? "chosen" : "";
          if (revealed) status = option.correct ? "right" : chosen === i ? "wrong" : "dim";
          return (
            <li key={option.text}>
              <button type="button" className={`option ${status}`} aria-pressed={chosen === i} disabled={revealed && !option.correct && chosen !== i} onClick={() => choose(i)}>
                <span className="key" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <Rich text={option.text} />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {revealed && (
        <p className={`feedback ${question.options[chosen].correct ? "good" : "bad"}`} role="status">
          <strong>{question.options[chosen].correct ? "To'g'ri!" : "Noto'g'ri."}</strong> <Rich text={question.e} />
        </p>
      )}
      <div className="row end">
        {mode === "exam" && (
          <button type="button" className="btn btn-outline" disabled={current === 0} onClick={() => move(current - 1)}>
            Oldingi
          </button>
        )}
        <button type="button" className="btn btn-primary" disabled={mode === "practice" && chosen === null} onClick={next}>
          {last ? "Natijani ko'rish" : "Keyingi savol"}
        </button>
      </div>
      <Confirm
        open={confirm === "finish"}
        title="Testni yakunlaysizmi?"
        text={`${unanswered} ta savolga javob bermadingiz. Ular xato hisoblanadi.`}
        action="Yakunlash"
        onConfirm={() => onFinish(session)}
        onCancel={() => setConfirm(null)}
      />
      <Confirm
        open={confirm === "quit"}
        title="Testni to'xtatasizmi?"
        text="Bu testning natijasi saqlanmaydi."
        action="To'xtatish"
        onConfirm={() => setSession(null)}
        onCancel={() => setConfirm(null)}
      />
    </section>
  );
}

function Result({ result, onRetry, onNew }) {
  const { session, record } = result;
  const grade = testGrade(record.percent);
  const mistakes = session.questions
    .map((q, i) => ({ q, answer: session.answers[i] }))
    .filter(({ q, answer }) => !q.options[answer]?.correct);

  return (
    <>
      {record.percent >= 86 && <Confetti />}
      <section className="panel result">
        <Ring ratio={record.percent / 100}>
          <strong>{record.percent}%</strong>
          <span>
            {record.correct} / {record.total}
          </span>
        </Ring>
        <div>
          <h1>
            Baho: {grade.mark}. {grade.label}
          </h1>
          <p className="muted">
            +{record.xp} ball. Sarflangan vaqt {clock(record.secs)}.
          </p>
          <div className="row">
            {mistakes.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={onRetry}>
                {mistakes.length} ta xatoni qayta ishlash
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={onNew}>
              Yangi test
            </button>
          </div>
        </div>
        <Sticker name={record.percent >= 86 ? "trophy" : record.percent >= 56 ? "medal" : "book"} size={96} tilt={10} className="pop" />
      </section>
      {mistakes.length > 0 && (
        <section>
          <h2>Xatolar tahlili</h2>
          <ul className="mistakes">
            {mistakes.map(({ q, answer }) => (
              <li key={q.id} className="panel">
                <h3>
                  <Rich text={q.q} />
                </h3>
                {q.c && <Code>{q.c}</Code>}
                <p className="yours">
                  Sizning javobingiz: {answer === null ? "javob berilmadi" : <Rich text={q.options[answer].text} />}
                </p>
                <p className="correct">
                  To'g'ri javob: <Rich text={q.o[0]} />
                </p>
                <p className="muted">
                  <Rich text={q.e} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

export default function Test() {
  const { state, update } = useStore();
  const [session, setSession] = useState(null);
  const [result, setResult] = useState(null);

  const finish = (done) => {
    const correct = done.questions.filter((q, i) => q.options[done.answers[i]]?.correct).length;
    const percent = Math.round((correct / done.questions.length) * 100);
    const end = done.deadline ? Math.min(Date.now(), done.deadline) : Date.now();
    const record = {
      id: `t${done.startedAt}`,
      at: Date.now(),
      level: done.level,
      topic: done.topic,
      mode: done.mode,
      total: done.questions.length,
      correct,
      percent,
      grade: testGrade(percent).mark,
      xp: Math.round(correct * 10 * multiplier(streakInfo(state.visits).current)),
      secs: Math.round((end - done.startedAt) / 1000),
    };
    const answers = done.questions
      .map((q, i) => ({ id: q.id, chosen: done.answers[i], ok: Boolean(q.options[done.answers[i]]?.correct) }))
      .filter((a) => a.chosen !== null);
    update(actions.addTest, record, answers);
    setResult({ session: done, record });
    setSession(null);
    window.scrollTo(0, 0);
  };

  const retry = async () => {
    const wrong = result.session.questions.filter((q, i) => !q.options[result.session.answers[i]]?.correct);
    const bank = await loadJson(`tests-${result.session.level}`);
    const ids = new Set(wrong.map((q) => q.id));
    const questions = bank.filter((q) => ids.has(q.id)).map(withOptions);
    setResult(null);
    setSession(newSession({ questions, level: result.session.level, mode: "practice", topic: "Xatolar ustida ishlash" }));
  };

  if (session) return <Run session={session} setSession={setSession} onFinish={finish} />;
  if (result) return <Result result={result} onRetry={retry} onNew={() => setResult(null)} />;
  return <Setup onStart={setSession} />;
}
