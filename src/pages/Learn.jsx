import { useState } from "react";
import Icon from "../components/Icon";
import Sticker from "../components/Sticker";
import { Code, LevelPills, LoadError, Loading, Pills, Progress, Rich, SpeakButton } from "../components/ui";
import { useJson } from "../lib/data";
import { normalize } from "../lib/grade";
import { SECTIONS, levelById } from "../lib/levels";
import { actions, useStore } from "../lib/store";

function Tips({ data }) {
  const blocks = [
    { title: "Suhbat bosqichlari", sticker: "calendar", items: data.stages, ordered: true },
    { title: "Qanday tayyorlanish kerak", sticker: "target", items: data.prep },
    { title: "Ko'p uchraydigan xatolar", sticker: "brain", items: data.mistakes },
  ];
  return (
    <section className="panel tips" aria-label="Daraja bo'yicha tavsiyalar">
      <p className="goal">
        <strong>Sizdan kutiladi:</strong> {data.goal}
      </p>
      {blocks.map((block) => {
        const List = block.ordered ? "ol" : "ul";
        return (
          <details key={block.title}>
            <summary>
              <Sticker name={block.sticker} size={38} tilt={-6} />
              <span>{block.title}</span>
              <Icon name="chevron" />
            </summary>
            <List>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </List>
          </details>
        );
      })}
    </section>
  );
}

function Topic({ item, sectionName, open, onToggle }) {
  const { state, update } = useStore();
  const learned = state.learned[item.id] > 0;
  return (
    <li className={`topic ${open ? "open" : ""} ${learned ? "learned" : ""}`}>
      <button type="button" className="topic-head" aria-expanded={open} onClick={onToggle}>
        <span className="tick" aria-hidden="true" />
        <span className="topic-title">
          <Rich text={item.q} />
          <small>{sectionName}</small>
          {learned && <span className="sr-only">(o'rganilgan)</span>}
        </span>
        <Icon name="chevron" />
      </button>
      {open && (
        <div className="topic-body">
          <p>
            <Rich text={item.a} />
          </p>
          {item.c && <Code>{item.c}</Code>}
          {item.tip && (
            <p className="note">
              <strong>Maslahat:</strong> {item.tip}
            </p>
          )}
          <div className="row">
            <button type="button" className={`btn btn-small ${learned ? "btn-outline" : "btn-primary"}`} onClick={() => update(actions.toggleLearned, item.id)}>
              {learned ? "Belgini olib tashlash" : "O'rgandim"}
            </button>
            <SpeakButton text={`${item.q} ${item.a}`} />
          </div>
        </div>
      )}
    </li>
  );
}

export default function Learn() {
  const { state } = useStore();
  const level = levelById[state.settings.level] ?? levelById.junior;
  const { data, error, retry } = useJson(`learn-${level.id}`);
  const [section, setSection] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const needle = normalize(query.trim());
  const visible = (data?.items ?? []).filter(
    (item) => (section === "all" || item.s === section) && (!needle || normalize(`${item.q} ${item.a}`).includes(needle)),
  );
  const learned = (data?.items ?? []).filter((item) => state.learned[item.id] > 0).length;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>O'rganish</h1>
          <p className="muted">Suhbatda beriladigan savollar, namunaviy javoblar va tavsiyalar.</p>
        </div>
        <Sticker name="book" size={84} tilt={8} />
      </header>
      <LevelPills />
      {error && <LoadError retry={retry} />}
      {!data && !error && <Loading />}
      {data && (
        <>
          <Tips data={data} />
          <Progress label={`${level.name}: o'rganildi`} value={learned} max={data.items.length} color={level.color} />
          <div className="filters">
            <Pills
              label="Mavzu bo'limi"
              value={section}
              onChange={setSection}
              options={[{ value: "all", label: "Hammasi" }, ...SECTIONS.map((s) => ({ value: s, label: level.sections[s] }))]}
            />
            <input id="learn-search" type="search" className="input" placeholder="Qidirish: closure, flexbox…" aria-label="Savollardan qidirish" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          {visible.length ? (
            <ul className="topics">
              {visible.map((item) => (
                <Topic key={item.id} item={item} sectionName={level.sections[item.s]} open={openId === item.id} onToggle={() => setOpenId(openId === item.id ? null : item.id)} />
              ))}
            </ul>
          ) : (
            <div className="empty">
              <Sticker name="target" size={64} />
              <p>"{query}" bo'yicha savol topilmadi. Boshqa so'z yoki bo'limni sinab ko'ring.</p>
            </div>
          )}
        </>
      )}
    </>
  );
}
