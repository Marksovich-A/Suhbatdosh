import { useEffect, useRef, useState } from "react";
import Sticker from "../../components/Sticker";
import platform from "../../lib/platform";
import { levelById } from "../../lib/levels";
import { useStore } from "../../lib/store";

const ACCESS_KEY = "suhbatdosh:access";

const STATUS = {
  idle: "Tayyor",
  connecting: "Ulanmoqda… mikrofonga ruxsat bering",
  live: "Suhbat ketmoqda, gapiravering",
  closed: "Suhbat tugadi",
};

export default function VoiceTalk({ talk, onFinish, onExit }) {
  const { state } = useStore();
  const [status, setStatus] = useState("idle");
  const [lines, setLines] = useState([]);
  const [error, setError] = useState("");
  const [ending, setEnding] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const session = useRef(null);
  const turnOpen = useRef(false);
  const reported = useRef(false);
  const finishNow = useRef(null);
  const bottom = useRef(null);

  const stop = () => {
    session.current?.stop();
    session.current = null;
  };

  // Bo'limdan chiqilsa mikrofon darhol o'chadi
  useEffect(() => stop, []);
  useEffect(() => {
    // Qavs shart: yangi brauzerlarda scrollIntoView Promise qaytaradi
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);
  // Model natijani yubormasa, tugma 30 soniyadan keyin yana ishlaydi
  useEffect(() => {
    if (!ending) return undefined;
    const timer = setTimeout(() => setEnding(false), 30_000);
    return () => clearTimeout(timer);
  }, [ending]);

  const start = () => {
    setError("");
    setEnding(false);
    setTimeUp(false);
    let access = "";
    try {
      access = localStorage.getItem(ACCESS_KEY) || "";
    } catch {
      // saqlash bloklangan
    }
    session.current = platform.live(
      { level: talk.level, lang: state.settings.lang, voice: state.settings.voice, name: state.settings.name, access },
      {
        onStatus: setStatus,
        onError: setError,
        onTimeUp: () => {
          setTimeUp(true);
          setEnding(true);
        },
        onTurnEnd: () => {
          turnOpen.current = false;
        },
        onText: (who, text) => {
          const append = turnOpen.current;
          turnOpen.current = true;
          setLines((all) => {
            const lastLine = all.at(-1);
            if (append && lastLine?.who === who) return [...all.slice(0, -1), { who, text: lastLine.text + text }];
            return [...all, { who, text }];
          });
        },
        // Natija kelgach, xayrlashuv eshitilishi uchun biroz kutiladi
        onResult: (result) => {
          if (reported.current) return; // natija bir marta saqlanadi
          reported.current = true;
          const done = () => {
            clearTimeout(timer);
            finishNow.current = null;
            stop();
            onFinish(result);
          };
          const timer = setTimeout(done, 4000);
          finishNow.current = done;
        },
      },
    );
  };

  const active = status === "connecting" || status === "live";

  return (
    <section className="talk">
      <div className="quiz-top">
        <strong>{levelById[talk.level].name}</strong>
        <span className="tag">Jonli suhbat</span>
        <button
          type="button"
          className="btn btn-small btn-outline quit"
          onClick={() => {
            // Baho kelib bo'lgan bo'lsa, chiqishda ham saqlanadi
            if (finishNow.current) {
              finishNow.current();
              return;
            }
            stop();
            onExit();
          }}
        >
          Chiqish
        </button>
      </div>
      <div className={`orb ${status === "live" ? "on" : ""}`}>
        <Sticker name="mic" size={110} />
      </div>
      <p className="center" role="status">
        {STATUS[status]}
      </p>
      {error && <p className="note bad">{error}</p>}
      {timeUp && <p className="note">Ulanish vaqti tugayapti, shuning uchun baho hozir so'raldi.</p>}
      <div className="transcript" aria-live="polite">
        {lines.map((line, i) => (
          <p key={i} className={`line ${line.who}`}>
            <small>{line.who === "me" ? "Siz" : "Suhbatdosh"}</small>
            {line.text}
          </p>
        ))}
        <span ref={bottom} />
      </div>
      <div className="row center">
        {!active && (
          <button type="button" className="btn btn-primary" onClick={start}>
            {lines.length ? "Qayta ulanish" : "Mikrofonni yoqib boshlash"}
          </button>
        )}
        {status === "live" && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={ending}
            onClick={() => {
              setEnding(true);
              session.current?.finish();
            }}
          >
            {ending ? "Natija tayyorlanmoqda…" : "Yakunlab, baho olish"}
          </button>
        )}
        {active && (
          <button type="button" className="btn btn-outline" onClick={stop}>
            Mikrofonni o'chirish
          </button>
        )}
      </div>
      <p className="muted center">Baho saqlanishi uchun suhbatni "Yakunlab, baho olish" tugmasi bilan tugating.</p>
    </section>
  );
}
