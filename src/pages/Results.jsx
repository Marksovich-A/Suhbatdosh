import { useState } from "react";
import index from "../data/index.json";
import Icon from "../components/Icon";
import Sticker from "../components/Sticker";
import { achievements } from "../lib/achievements";
import { LEVELS, levelById } from "../lib/levels";
import { streakInfo, totalXp, useStore } from "../lib/store";

const date = (time) => new Date(time).toLocaleDateString("en-GB");
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
const show = (value, suffix = "") => (value === null ? "–" : `${Math.round(value * 10) / 10}${suffix}`);

// So'nggi 12 test: ustun balandligi foiz, rangi daraja
function Chart({ tests }) {
  const [active, setActive] = useState(null);
  const recent = tests.slice(-12);
  if (!recent.length) {
    return (
      <div className="empty">
        <Sticker name="target" size={64} />
        <p>Birinchi testni ishlasangiz, natijalar grafigi shu yerda chiqadi.</p>
        <a className="btn btn-primary" href="#test">
          Testni boshlash
        </a>
      </div>
    );
  }
  const shown = recent[active ?? recent.length - 1];
  const levels = LEVELS.filter((level) => recent.some((t) => t.level === level.id));
  return (
    <figure className="chart" aria-label="So'nggi testlar natijasi, foizda">
      <div className="chart-area">
        {[100, 50, 0].map((mark) => (
          <span key={mark} className="gridline" style={{ bottom: `${mark}%` }}>
            <i>{mark}%</i>
          </span>
        ))}
        <div className="chart-bars" onMouseLeave={() => setActive(null)}>
          {recent.map((t, i) => (
            <button
              key={t.id}
              type="button"
              className={`chart-col ${shown === t ? "active" : ""}`}
              aria-label={`${date(t.at)}, ${levelById[t.level].name}, ${t.percent}%`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className="chart-bar" style={{ height: `${Math.max(t.percent, 2)}%`, background: `var(--c-${t.level})` }} />
              <span className="chart-x">{levelById[t.level].tag}</span>
            </button>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">
        <strong>{shown.percent}%</strong> {levelById[shown.level].name}, {shown.topic || "barcha mavzular"}, {date(shown.at)}
      </figcaption>
      <ul className="legend">
        {levels.map((level) => (
          <li key={level.id}>
            <i style={{ background: `var(--c-${level.id})` }} />
            {level.name}
          </li>
        ))}
      </ul>
    </figure>
  );
}

export default function Results() {
  const { state } = useStore();
  const { tests, interviews } = state;
  const streak = streakInfo(state.visits);
  const album = achievements(state);
  const history = [
    ...tests.map((t) => ({ ...t, type: "test" })),
    ...interviews.map((t) => ({ ...t, type: "talk" })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 20);

  const stats = [
    { label: "Jami ball", value: totalXp(state) },
    { label: "Eng uzun kombo", value: `${streak.best} kun` },
    { label: `Testlar o'rtachasi (${tests.length}\u00a0ta)`, value: show(mean(tests.map((t) => t.percent)), "%") },
    { label: `Suhbatlar o'rtachasi (${interviews.length}\u00a0ta)`, value: show(mean(interviews.map((t) => t.overall)), " / 10") },
  ];

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Natijalar</h1>
          <p className="muted">Test va suhbat baholaringiz, kombo va yutuqlar.</p>
        </div>
        <Sticker name="medal" size={84} tilt={8} />
      </header>

      <ul className="stats panel">
        {stats.map((stat) => (
          <li key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </li>
        ))}
      </ul>

      <section className="panel">
        <h2>So'nggi testlar</h2>
        <Chart tests={tests} />
      </section>

      <section className="panel">
        <h2>Darajalar bo'yicha</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Daraja</th>
                <th scope="col">Test</th>
                <th scope="col">Rekord</th>
                <th scope="col">Suhbat</th>
                <th scope="col">Dars</th>
              </tr>
            </thead>
            <tbody>
              {LEVELS.map((level) => {
                const mine = tests.filter((t) => t.level === level.id);
                const talks = interviews.filter((t) => t.level === level.id);
                const learned = Object.keys(state.learned).filter((id) => state.learned[id] > 0 && id.startsWith(level.learnPrefix)).length;
                return (
                  <tr key={level.id}>
                    <th scope="row">{level.name}</th>
                    <td>{show(mean(mine.map((t) => t.percent)), "%")}</td>
                    <td>{mine.length ? `${Math.max(...mine.map((t) => t.percent))}%` : "–"}</td>
                    <td>{show(mean(talks.map((t) => t.overall)))}</td>
                    <td>
                      {learned} / {index[level.id].learn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="muted small">Test va suhbat: o'rtacha natija. Rekord: eng yaxshi test. Dars: o'rganilgan mavzular.</p>
      </section>

      <section className="panel">
        <h2>
          Stiker albomi: {album.filter((a) => a.done).length} / {album.length}
        </h2>
        <ul className="album">
          {album.map((item, i) => (
            <li key={item.name} className={item.done ? "won" : "locked"}>
              <Sticker name={item.sticker} size={72} tilt={i % 2 ? 6 : -6} />
              <strong>{item.name}</strong>
              <small>{item.how}</small>
              <span className="sr-only">{item.done ? "olingan" : "hali olinmagan"}</span>
            </li>
          ))}
        </ul>
      </section>

      {history.length > 0 && (
        <section className="panel">
          <h2>Tarix</h2>
          <ul className="history">
            {history.map((item) => (
              <li key={item.id}>
                <span className={`mark ${item.type === "test" ? `mark-${item.grade}` : ""}`}>
                  {item.type === "test" ? item.grade : <Icon name="mic" size={20} />}
                </span>
                <span>
                  {item.type === "test" ? "Test" : item.mode === "voice" ? "Ovozli suhbat" : "Suhbat"}: {levelById[item.level]?.name}
                  <small>{date(item.at)}</small>
                </span>
                <strong>{item.type === "test" ? `${item.correct}/${item.total}` : `${item.overall}/10`}</strong>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
