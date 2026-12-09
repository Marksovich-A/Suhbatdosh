import index from "../data/index.json";
import Sticker from "../components/Sticker";
import { Progress } from "../components/ui";
import { LEVELS, levelById } from "../lib/levels";
import { go } from "../lib/route";
import { actions, dayKey, multiplier, shiftDay, streakInfo, useStore } from "../lib/store";

const WEEKDAYS = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];

// Oxirgi 5 hafta: har tashrif kuni bitta koshin yonadi
function TileWall({ visits }) {
  const today = dayKey();
  const weekday = (new Date().getDay() + 6) % 7; // dushanba = 0
  const first = shiftDay(today, -weekday - 28);
  const days = Array.from({ length: 35 }, (_, i) => shiftDay(first, i));
  return (
    <div className="tiles">
      {WEEKDAYS.map((name) => (
        <span key={name} className="tile-head">
          {name}
        </span>
      ))}
      {days.map((day) => {
        const lit = visits.has(day);
        const status = day === today ? "today" : day > today ? "future" : "";
        return (
          <span key={day} className={`tile ${lit ? "lit" : ""} ${status}`} title={`${day}${lit ? ": tashrif bor" : ""}`}>
            {Number(day.slice(8))}
          </span>
        );
      })}
    </div>
  );
}

export default function Home() {
  const { state, update } = useStore();
  const streak = streakInfo(state.visits);
  const today = dayKey();
  const isToday = (time) => dayKey(new Date(time)) === today;
  const level = levelById[state.settings.level] ?? LEVELS[0];

  const goals = [
    { label: "1 ta test ishlang (20 savol)", done: state.tests.some((t) => isToday(t.at)), route: "test" },
    {
      label: "3 ta mavzu o'rganing",
      done: Object.values(state.learned).filter((t) => t > 0 && isToday(t)).length >= 3,
      route: "organish",
    },
    { label: "1 ta suhbat mashqi o'ting", done: state.interviews.some((t) => isToday(t.at)), route: "suhbat" },
  ];
  const doneCount = goals.filter((g) => g.done).length;

  const open = (levelId, route) => {
    update(actions.settings, { level: levelId });
    go(route);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="hello">Salom{state.settings.name ? `, ${state.settings.name}` : ""}!</p>
          <h1>Frontend suhbatiga har kuni tayyorlaning</h1>
          <p className="lead">
            {level.name} darajasi uchun {index[level.id].learn} ta suhbat savoli va {index[level.id].tests} ta test sizni kutyapti.
          </p>
          <div className="row">
            <a className="btn btn-primary" href="#test">
              Bugungi testni boshlash
            </a>
            <a className="btn btn-outline" href="#suhbat">
              Suhbat mashqi
            </a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Sticker name="laptop" size={150} tilt={-6} className="pop a" />
          <Sticker name="rocket" size={96} tilt={12} className="pop b" />
          <Sticker name="mic" size={84} tilt={-14} className="pop c" />
          <Sticker name="trophy" size={78} tilt={8} className="pop d" />
          <Sticker name="coffee" size={66} tilt={-4} className="pop e" />
          <span className="tag-sticker">Offer sari!</span>
        </div>
      </section>

      <div className="home-grid">
        <section className="panel combo" aria-labelledby="combo-title">
          <div className="combo-head">
            <Sticker name="flame" size={72} tilt={-7} />
            <div>
              <h2 id="combo-title">{streak.current} kunlik kombo</h2>
              <p className="muted">
                Eng uzuni {streak.best} kun. Hozir ballar ×{multiplier(streak.current).toFixed(1)} hisoblanadi.
              </p>
            </div>
          </div>
          <TileWall visits={streak.set} />
        </section>

        <section className="panel" aria-labelledby="goals-title">
          <h2 id="goals-title">Bugungi vazifalar</h2>
          <p className="muted">
            {doneCount === 3 ? "Hammasi bajarildi. Ertaga ham keling!" : `${doneCount} / 3 bajarildi`}
          </p>
          <ul className="goals">
            {goals.map((goal) => (
              <li key={goal.label}>
                <a href={`#${goal.route}`} className={goal.done ? "done" : ""}>
                  <span className="tick" aria-hidden="true" />
                  {goal.label}
                  {goal.done && <span className="sr-only"> (bajarildi)</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="levels-title">
        <h2 id="levels-title">Darajalar zinapoyasi</h2>
        <ol className="ladder">
          {LEVELS.map((item) => {
            const learned = Object.entries(state.learned).filter(([id, t]) => t > 0 && id.startsWith(item.learnPrefix)).length;
            const tests = state.tests.filter((t) => t.level === item.id);
            const talks = state.interviews.filter((t) => t.level === item.id);
            const bestTest = tests.length ? `${Math.max(...tests.map((t) => t.percent))}%` : "hali yo'q";
            const bestTalk = talks.length ? `${Math.max(...talks.map((t) => t.overall))} / 10` : "hali yo'q";
            return (
              <li key={item.id} className={`rung ${item.id === level.id ? "current" : ""}`} style={{ "--lv": item.color }}>
                <Sticker name={item.sticker} size={68} tilt={-6} />
                <div className="rung-body">
                  <h3>{item.name}</h3>
                  <p className="muted">{item.about}</p>
                  <Progress label="O'rganildi" value={learned} max={index[item.id].learn} color={item.color} />
                  <dl className="facts">
                    <div>
                      <dt>Eng yaxshi test</dt>
                      <dd>{bestTest}</dd>
                    </div>
                    <div>
                      <dt>Eng yaxshi suhbat</dt>
                      <dd>{bestTalk}</dd>
                    </div>
                  </dl>
                </div>
                <div className="rung-actions">
                  <button type="button" className="btn btn-small btn-primary" onClick={() => open(item.id, "organish")}>
                    O'rganish
                  </button>
                  <button type="button" className="btn btn-small btn-outline" onClick={() => open(item.id, "test")}>
                    Test
                  </button>
                  <button type="button" className="btn btn-small btn-outline" onClick={() => open(item.id, "suhbat")}>
                    Suhbat
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
