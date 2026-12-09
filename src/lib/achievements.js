// Stiker albomi: har bir yutuq saqlangan natijalardan hisoblanadi.
import index from "../data/index.json";
import { projects } from "../data/career";
import { LEVELS } from "./levels";
import { streakInfo } from "./store";

export function achievements(state) {
  const best = streakInfo(state.visits).best;
  const learned = Object.keys(state.learned).filter((id) => state.learned[id] > 0);
  const { tests, interviews } = state;

  return [
    { sticker: "target", name: "Birinchi qadam", how: "Birinchi testni ishlang", done: tests.length > 0 },
    { sticker: "bolt", name: "O'nlik", how: "10 ta test ishlang", done: tests.length >= 10 },
    { sticker: "diamond", name: "Benuqson", how: "20 savollik testda 100%", done: tests.some((t) => t.total >= 20 && t.percent === 100) },
    { sticker: "trophy", name: "A'lochi", how: "Imtihon rejimida 5 baho", done: tests.some((t) => t.mode === "exam" && t.total >= 20 && t.grade === 5) },
    { sticker: "flame", name: "Olov yondi", how: "3 kunlik kombo", done: best >= 3 },
    { sticker: "calendar", name: "Bir hafta", how: "7 kunlik kombo", done: best >= 7 },
    { sticker: "mountain", name: "Cho'qqi sari", how: "14 kunlik kombo", done: best >= 14 },
    { sticker: "crown", name: "Temir iroda", how: "30 kunlik kombo", done: best >= 30 },
    { sticker: "mic", name: "Birinchi suhbat", how: "Bitta suhbat mashqini tugating", done: interviews.length > 0 },
    { sticker: "briefcase", name: "Offer hidi", how: "To'liq suhbatda 8 va undan yuqori ball", done: interviews.some((t) => t.part === "full" && t.overall >= 8) },
    { sticker: "book", name: "Kitobxon", how: "50 ta mavzu o'rganing", done: learned.length >= 50 },
    {
      sticker: "star",
      name: "Daraja ustasi",
      how: "Bitta darajaning hamma mavzusini o'rganing",
      done: LEVELS.some((level) => learned.filter((id) => id.startsWith(level.learnPrefix)).length >= index[level.id].learn),
    },
    { sticker: "rocket", name: "Zinapoya", how: "To'rt darajaning hammasida test ishlang", done: new Set(tests.map((t) => t.level)).size === LEVELS.length },
    {
      sticker: "laptop",
      name: "Quruvchi",
      how: "Bitta loyihaning hamma bandini belgilang",
      done: Object.values(projects)
        .flat()
        .some((project) => project.features.every((_, i) => state.checks[`${project.id}:${i}`] > 0)),
    },
  ];
}
