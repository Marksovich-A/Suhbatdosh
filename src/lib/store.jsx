// Ilovaning butun holati: kombo, baholar, o'rganilgan mavzular va sozlamalar.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import platform from "./platform";

const LIMITS = { tests: 100, interviews: 40, interviewsWithAnswers: 10 };

export const emptyState = () => ({
  resetAt: 0,
  visits: [], // "2026-12-09" ko'rinishidagi kunlar
  tests: [],
  interviews: [],
  learned: {}, // id -> vaqt (manfiy bo'lsa: belgi olib tashlangan)
  checks: {}, // loyiha va ro'yxat belgilari, xuddi shu format
  seen: {}, // savol id -> [to'g'rimi, vaqt]
  settings: { name: "", level: "junior", lang: "uz-UZ", voice: "Kore", updatedAt: 0 },
});

/* ---------- kunlar va kombo ---------- */

export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function shiftDay(key, delta) {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + delta));
}

export function streakInfo(visits, today = dayKey()) {
  const set = new Set(visits);
  let current = 0;
  let day = set.has(today) ? today : shiftDay(today, -1);
  while (set.has(day)) {
    current += 1;
    day = shiftDay(day, -1);
  }
  let best = 0;
  let run = 0;
  let previous = null;
  for (const key of [...set].sort()) {
    run = previous && shiftDay(previous, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    previous = key;
  }
  return { current, best, set };
}

// Kombo ball ko'paytirgichi: har kun +0.1, eng ko'pi x2.
export const multiplier = (streak) => 1 + Math.min(streak, 10) / 10;

export function totalXp(state) {
  const learned = Object.values(state.learned).filter((t) => t > 0).length;
  const sum = (list) => list.reduce((total, item) => total + (item.xp || 0), 0);
  return sum(state.tests) + sum(state.interviews) + learned * 5;
}

/* ---------- birlashtirish (ikki qurilma yoki eski saqlanma) ---------- */

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function unionById(a, b, limit) {
  const map = new Map(a.map((item) => [item.id, item]));
  for (const item of b) if (item?.id && !map.has(item.id)) map.set(item.id, item);
  return [...map.values()].sort((x, y) => x.at - y.at).slice(-limit);
}

function newest(a, b, time) {
  if (!isObject(b)) return a;
  const result = { ...a };
  for (const [key, value] of Object.entries(b)) {
    if (!(key in result) || time(value) > time(result[key])) result[key] = value;
  }
  return result;
}

export function merge(current, incoming) {
  if (!isObject(incoming)) return current;
  const mine = current.resetAt || 0;
  const theirs = Number(incoming.resetAt) || 0;
  if (theirs < mine) return current; // tozalashdan oldingi eski nusxa
  const base = theirs > mine ? { ...emptyState(), resetAt: theirs, settings: current.settings } : current;
  const next = {
    resetAt: base.resetAt,
    visits: Array.isArray(incoming.visits) ? [...new Set([...base.visits, ...incoming.visits])].sort() : base.visits,
    tests: Array.isArray(incoming.tests) ? unionById(base.tests, incoming.tests, LIMITS.tests) : base.tests,
    interviews: Array.isArray(incoming.interviews)
      ? unionById(base.interviews, incoming.interviews, LIMITS.interviews)
      : base.interviews,
    learned: newest(base.learned, incoming.learned, Math.abs),
    checks: newest(base.checks, incoming.checks, Math.abs),
    seen: newest(base.seen, incoming.seen, (v) => v?.[1] ?? 0),
    settings:
      (incoming.settings?.updatedAt ?? 0) > base.settings.updatedAt
        ? { ...base.settings, ...incoming.settings }
        : base.settings,
  };
  return JSON.stringify(next) === JSON.stringify(current) ? current : next;
}

/* ---------- amallar ---------- */

const toggle = (map, key) => ({ ...map, [key]: map[key] > 0 ? -Date.now() : Date.now() });

export const actions = {
  visit(state) {
    const today = dayKey();
    return state.visits.includes(today) ? state : { ...state, visits: [...state.visits, today].sort() };
  },
  addTest(state, record, answers) {
    if (state.tests.some((t) => t.id === record.id)) return state; // bir test bir marta yoziladi
    const seen = { ...state.seen };
    for (const answer of answers) seen[answer.id] = [answer.ok ? 1 : 0, Date.now()];
    return { ...state, tests: [...state.tests, record].slice(-LIMITS.tests), seen };
  },
  addInterview(state, record) {
    if (state.interviews.some((t) => t.id === record.id)) return state;
    const list = [...state.interviews, record].slice(-LIMITS.interviews);
    const keepFrom = list.length - LIMITS.interviewsWithAnswers;
    return {
      ...state,
      interviews: list.map((item, i) => (i < keepFrom && item.answers ? { ...item, answers: undefined } : item)),
    };
  },
  toggleLearned: (state, id) => ({ ...state, learned: toggle(state.learned, id) }),
  toggleCheck: (state, key) => ({ ...state, checks: toggle(state.checks, key) }),
  settings: (state, patch) => ({ ...state, settings: { ...state.settings, ...patch, updatedAt: Date.now() } }),
  reset: (state) => ({ ...emptyState(), resetAt: Date.now(), visits: [dayKey()], settings: state.settings }),
};

/* ---------- React ---------- */

const StoreContext = createContext(null);

export const useStore = () => useContext(StoreContext);

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => actions.visit(merge(emptyState(), platform.loadLocal())));

  // Boshqa qurilma yoki tabdan kelgan ma'lumot
  useEffect(() => platform.connect((remote) => setState((s) => merge(s, remote))), []);

  useEffect(() => {
    platform.save(state);
  }, [state]);

  // Ilova kechasi ochiq qolsa ham yangi kun hisoblanadi
  useEffect(() => {
    const record = () => {
      if (document.visibilityState === "visible") setState(actions.visit);
    };
    document.addEventListener("visibilitychange", record);
    const timer = setInterval(record, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", record);
      clearInterval(timer);
    };
  }, []);

  const update = useCallback((action, ...args) => setState((s) => action(s, ...args)), []);
  const value = useMemo(() => ({ state, update }), [state, update]);
  return <StoreContext value={value}>{children}</StoreContext>;
}
