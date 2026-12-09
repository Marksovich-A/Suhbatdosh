import { useState } from "react";
import * as career from "../data/career";
import Sticker from "../components/Sticker";
import { CopyButton, LevelPills, Pills, Progress } from "../components/ui";
import { levelById } from "../lib/levels";
import { actions, useStore } from "../lib/store";

const TABS = [
  { value: "projects", label: "Loyihalar" },
  { value: "cv", label: "CV va GitHub" },
  { value: "search", label: "Ish qidirish" },
  { value: "day", label: "Suhbat kuni" },
  { value: "plan", label: "30 kunlik reja" },
];

function Checklist({ items, prefix }) {
  const { state, update } = useStore();
  return (
    <ul className="checklist">
      {items.map((item, i) => {
        const key = `${prefix}:${i}`;
        return (
          <li key={key}>
            <label>
              <input id={`check-${key}`} type="checkbox" checked={state.checks[key] > 0} onChange={() => update(actions.toggleCheck, key)} />
              <span>{item}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

function Projects() {
  const { state } = useStore();
  const level = levelById[state.settings.level] ?? levelById.junior;
  return (
    <>
      <LevelPills />
      <p className="muted">{level.name} uchun loyihalar. Bittasini oxirigacha yetkazish uchtasini boshlab qo'yishdan afzal.</p>
      <div className="projects">
        {career.projects[level.id].map((project) => {
          const done = project.features.filter((_, i) => state.checks[`${project.id}:${i}`] > 0).length;
          return (
            <article key={project.id} className="panel project" style={{ "--lv": level.color }}>
              <h3>{project.title}</h3>
              <p>{project.why}</p>
              <dl className="meta">
                <dt>Texnologiya</dt>
                <dd>{project.stack}</dd>
                <dt>Muddat</dt>
                <dd>{project.time}</dd>
              </dl>
              <Progress label="Tayyor qismlar" value={done} max={project.features.length} color={level.color} />
              <h4>Bo'lishi kerak</h4>
              <Checklist items={project.features} prefix={project.id} />
              <h4>Qanday boshlash</h4>
              <ol>
                {project.start.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="note">
                <strong>Suhbatda:</strong> {project.talk}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}

function Search() {
  const [lang, setLang] = useState("uz");
  return (
    <>
      <section className="panel">
        <h2>Qayerdan qidirish</h2>
        <dl className="where">
          {career.whereToSearch.map((place) => (
            <div key={place.title}>
              <dt>{place.title}</dt>
              <dd>{place.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="panel">
        <h2>Tayyor xabarlar</h2>
        <p className="muted">Kvadrat qavs ichini o'zingizga moslang.</p>
        <Pills
          label="Xabar tili"
          value={lang}
          onChange={setLang}
          options={[
            { value: "uz", label: "O'zbekcha" },
            { value: "en", label: "Inglizcha" },
          ]}
        />
        {career.templates.map((template) => (
          <div key={template.id} className="template">
            <div className="template-head">
              <h3>{template.title}</h3>
              <CopyButton text={template[lang]} />
            </div>
            <p lang={lang}>{template[lang]}</p>
          </div>
        ))}
      </section>
    </>
  );
}

export default function Career() {
  const [tab, setTab] = useState("projects");
  const { market } = career;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Ishga yordam</h1>
          <p className="muted">Qanday loyiha qilish, CV, ariza yozish va suhbat kuni uchun ko'rsatmalar.</p>
        </div>
        <Sticker name="briefcase" size={84} tilt={8} />
      </header>

      <section className="panel market" aria-labelledby="market-title">
        <h2 id="market-title">Bozor hozir qanday</h2>
        <ul className="stats">
          {market.stats.map((stat) => (
            <li key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
        <p>{market.takeaway}</p>
        <p className="muted small">
          Manba:{" "}
          <a href={market.source} target="_blank" rel="noreferrer">
            {market.note}
          </a>
        </p>
      </section>

      <Pills label="Bo'lim" className="tabs" options={TABS} value={tab} onChange={setTab} />

      {tab === "projects" && <Projects />}
      {tab === "cv" && (
        <>
          <section className="panel">
            <h2>CV tekshiruv ro'yxati</h2>
            <Checklist items={career.cvChecklist} prefix="cv" />
          </section>
          <section className="panel">
            <h2>GitHub profili</h2>
            <Checklist items={career.githubChecklist} prefix="gh" />
          </section>
        </>
      )}
      {tab === "search" && <Search />}
      {tab === "day" && (
        <>
          <section className="panel">
            <h2>Suhbatdan oldin</h2>
            <Checklist items={career.dayChecklist} prefix="day" />
          </section>
          <section className="panel">
            <h2>Maosh haqida gaplashish</h2>
            <ul>
              {career.negotiation.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        </>
      )}
      {tab === "plan" && (
        <ol className="plan">
          {career.plan30.map((week, w) => (
            <li key={week.week} className="panel">
              <h2>
                {week.week}: {week.title}
              </h2>
              <Checklist items={week.tasks} prefix={`plan${w}`} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
