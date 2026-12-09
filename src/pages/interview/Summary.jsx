import Sticker from "../../components/Sticker";
import { Confetti, Rich, Ring } from "../../components/ui";
import { interviewVerdict } from "../../lib/grade";
import { levelById } from "../../lib/levels";
import { go } from "../../lib/route";

export default function Summary({ record, onClose }) {
  const level = levelById[record.level];
  const verdict = interviewVerdict(record.overall);
  const weak = record.parts.filter((p) => p.score < 7).sort((a, b) => a.score - b.score);

  return (
    <>
      {record.overall >= 8 && <Confetti />}
      <section className="panel result">
        <Ring ratio={record.overall / 10}>
          <strong>{record.overall}</strong>
          <span>10 balldan</span>
        </Ring>
        <div>
          <h1>{verdict.label}</h1>
          <p className="muted">
            {level.name} suhbati. +{record.xp} ball.
          </p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Yana suhbat
            </button>
            <button type="button" className="btn btn-outline" onClick={() => go("organish")}>
              Mavzularni takrorlash
            </button>
          </div>
        </div>
        <Sticker name={verdict.tone === "good" ? "trophy" : verdict.tone === "mid" ? "medal" : "book"} size={96} tilt={10} className="pop" />
      </section>

      <section className="panel">
        <h2>Qismlar bo'yicha</h2>
        <ul className="bars">
          {record.parts.map((part) => (
            <li key={part.name}>
              <span>{part.name}</span>
              <span className="bar">
                <span className={part.score >= 7 ? "good" : part.score >= 5 ? "mid" : "low"} style={{ width: `${part.score * 10}%` }} />
              </span>
              <strong>{part.score}</strong>
            </li>
          ))}
        </ul>
        {record.advice ? (
          <p className="note">{record.advice}</p>
        ) : (
          <p className="note">
            {weak.length
              ? `Eng avval "${weak[0].name}" qismini mustahkamlang: O'rganish bo'limida shu mavzularni o'qib, ovoz chiqarib aytib bering.`
              : "Hamma qismlar yaxshi. Endi bir daraja yuqoridagi savollarni sinab ko'ring."}
          </p>
        )}
      </section>

      {record.answers?.length > 0 && (
        <section className="panel">
          <h2>Savollar</h2>
          <ul className="history">
            {record.answers.map((a) => (
              <li key={a.q}>
                <span className="mark">{a.score}</span>
                <span>
                  <Rich text={a.q} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
