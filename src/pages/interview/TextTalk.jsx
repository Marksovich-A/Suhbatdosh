import { useEffect, useRef, useState } from "react";
import Icon from "../../components/Icon";
import Sticker from "../../components/Sticker";
import { Code, Rich, SpeakButton, useFeatures } from "../../components/ui";
import platform from "../../lib/platform";
import { keywordGrade, markMissed } from "../../lib/grade";
import { levelById } from "../../lib/levels";
import { useStore } from "../../lib/store";

// Mikrofonga aytilgan matnni javob maydoniga qo'shadi
function useDictation(onText) {
  const { state } = useStore();
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState("");
  const [error, setError] = useState("");
  const stopRef = useRef(null);

  const stop = () => stopRef.current?.();
  const start = () => {
    setError("");
    setListening(true);
    stopRef.current = platform.dictate({
      lang: state.settings.lang,
      onFinal: onText,
      onPartial: setPartial,
      onError: setError,
      onEnd: () => {
        setListening(false);
        setPartial("");
        stopRef.current = null;
      },
    });
  };

  useEffect(() => () => stopRef.current?.(), []);
  return { listening, partial, error, start, stop };
}

function Feedback({ item, result, onScore }) {
  const ai = result.source === "ai";
  return (
    <div className="panel verdict" role="status">
      <div className="score-line">
        <span className={`score ${result.score >= 7 ? "good" : result.score >= 5 ? "mid" : "low"}`}>{result.score}</span>
        <div>
          <h3>{result.score >= 7 ? "Yaxshi javob" : result.score >= 5 ? "Yarim yo'lda" : "Buni mustahkamlash kerak"}</h3>
          <p className="muted">
            {ai
              ? `10 balldan. Baholadi: ${platform.aiName}.`
              : result.skipped
                ? "Namunaviy javobni o'qib chiqing."
                : `10 balldan. ${result.total} ta asosiy fikrdan ${result.covered} tasi aytildi.`}
          </p>
        </div>
      </div>
      {result.notice && <p className="note">{result.notice} Hozircha asosiy tushunchalar bo'yicha baholandi.</p>}
      {ai && (
        <dl className="ai-feedback">
          <dt>To'g'ri aytilgani</dt>
          <dd>{result.good}</dd>
          <dt>Yetishmagani</dt>
          <dd>{result.missing}</dd>
          <dt>Maslahat</dt>
          <dd>{result.advice}</dd>
        </dl>
      )}
      <h4>Namunaviy javob</h4>
      <p>
        {ai || result.skipped
          ? <Rich text={item.a} />
          : markMissed(item.a, result.missed).map((piece, i) => (piece.mark ? <mark key={i}>{piece.text}</mark> : piece.text))}
      </p>
      {!ai && !result.skipped && result.missed.length > 0 && <p className="muted">Belgilangan joylar javobingizda uchramadi.</p>}
      {item.c && <Code>{item.c}</Code>}
      {item.tip && (
        <p className="note">
          <strong>Maslahat:</strong> {item.tip}
        </p>
      )}
      {!ai && !result.skipped && (
        <div className="adjust">
          <span>Ma'nosi to'g'ri bo'lsa, bahoni o'zingiz tuzating:</span>
          <button type="button" className="icon-button" aria-label="Ballni kamaytirish" disabled={result.score <= 0} onClick={() => onScore(result.score - 1)}>
            −
          </button>
          <strong>{result.score}</strong>
          <button type="button" className="icon-button" aria-label="Ballni oshirish" disabled={result.score >= 10} onClick={() => onScore(result.score + 1)}>
            +
          </button>
        </div>
      )}
    </div>
  );
}

export default function TextTalk({ talk, onFinish }) {
  const features = useFeatures();
  const level = levelById[talk.level];
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState("");
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState(null);
  const [done, setDone] = useState([]);
  const dictation = useDictation((text) => setAnswer((a) => (a ? `${a.trimEnd()} ${text}` : text)));

  const item = talk.questions[current];
  const last = current === talk.questions.length - 1;
  const entry = result && { section: item.s, question: item.q, answer, score: result.score };

  const submit = async () => {
    dictation.stop();
    let graded = null;
    let notice = "";
    if (features.ai) {
      setGrading(true);
      try {
        graded = await platform.grade({ levelName: level.name, question: item.q, reference: item.a, answer });
      } catch (error) {
        notice = error.message;
      }
      setGrading(false);
    }
    setResult(graded ?? { ...keywordGrade(answer, item.k), notice });
  };

  const skip = () => {
    dictation.stop();
    setResult({ score: 0, source: "keywords", skipped: true, missed: [], covered: 0, total: item.k.length });
  };

  const next = () => {
    const all = [...done, entry];
    if (last) {
      onFinish(all);
      return;
    }
    setDone(all);
    setCurrent(current + 1);
    setAnswer("");
    setResult(null);
    window.scrollTo(0, 0);
  };

  return (
    <section className="talk">
      <div className="quiz-top">
        <strong>
          {current + 1} / {talk.questions.length}
        </strong>
        <span className="tag">{level.sections[item.s]}</span>
        <button type="button" className="btn btn-small btn-outline quit" onClick={() => onFinish(entry ? [...done, entry] : done)}>
          Suhbatni yakunlash
        </button>
      </div>
      <div className="ask">
        <Sticker name="brain" size={60} tilt={-8} />
        <div className="bubble">
          <h2>
            <Rich text={item.q} />
          </h2>
          <SpeakButton text={item.q} />
        </div>
      </div>
      <label className="field">
        <span>Javobingiz</span>
        <textarea
          id="talk-answer"
          className="input"
          rows={6}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          readOnly={Boolean(result) || grading}
          placeholder="Suhbatdoshga gapirayotgandek yozing: ta'rif, misol, qachon ishlatasiz…"
        />
      </label>
      {dictation.partial && <p className="muted">{dictation.partial}</p>}
      {dictation.error && <p className="note bad">{dictation.error}</p>}
      {!result && (
        <div className="row">
          {features.dictate && (
            <button type="button" className={`btn ${dictation.listening ? "btn-live" : "btn-outline"}`} onClick={dictation.listening ? dictation.stop : dictation.start} disabled={grading}>
              <Icon name={dictation.listening ? "stop" : "mic"} />
              {dictation.listening ? "To'xtatish" : "Aytib berish"}
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={submit} disabled={!answer.trim() || grading || dictation.listening}>
            {grading ? "Baholanmoqda…" : "Javobni baholash"}
          </button>
          <button type="button" className="btn btn-outline" onClick={skip} disabled={grading}>
            Bilmayman
          </button>
        </div>
      )}
      {result && (
        <>
          <Feedback item={item} result={result} onScore={(score) => setResult({ ...result, score })} />
          <div className="row end">
            <button type="button" className="btn btn-primary" onClick={next}>
              {last ? "Natijani ko'rish" : "Keyingi savol"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
