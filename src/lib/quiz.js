// Savollarni tanlash.
import { SECTIONS } from "./levels";

export function shuffle(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Har testda: avval xato qilinganlardan ko'pi bilan 5 ta, keyin yangi savollar,
// keyin eng uzoq vaqt ko'rilmaganlar.
export function pickTest(bank, seen, topic, count = 20) {
  const pool = topic ? bank.filter((q) => q.t === topic) : bank;
  const wrong = shuffle(pool.filter((q) => seen[q.id]?.[0] === 0));
  const fresh = shuffle(pool.filter((q) => !seen[q.id]));
  const right = pool.filter((q) => seen[q.id]?.[0] === 1).sort((a, b) => seen[a.id][1] - seen[b.id][1]);
  const picked = [...wrong.slice(0, 5), ...fresh, ...right, ...wrong.slice(5)].slice(0, count);
  return shuffle(picked).map(withOptions);
}

// Bazada to'g'ri javob doim birinchi turadi, shuning uchun variantlar aralashtiriladi.
export function withOptions(question) {
  return { ...question, options: shuffle(question.o.map((text, i) => ({ text, correct: i === 0 }))) };
}

export function pickInterview(items, part, asked) {
  const fromSection = (section) => {
    const pool = shuffle(items.filter((item) => item.s === section));
    return [...pool.filter((item) => !asked.has(item.q)), ...pool.filter((item) => asked.has(item.q))];
  };
  if (part !== "full") return fromSection(part).slice(0, 5);
  return SECTIONS.flatMap((section) => {
    if (section !== "hr") return fromSection(section).slice(0, 2);
    // Haqiqiy suhbatdek tanishuv savolidan boshlanadi
    const opener = items.find((item) => item.s === "hr");
    return [opener, ...fromSection("hr").filter((item) => item !== opener).slice(0, 1)];
  });
}
