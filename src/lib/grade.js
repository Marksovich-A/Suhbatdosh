// Baholash: test uchun 5 ballik shkala, ochiq javob uchun kalit tushunchalar.

export function testGrade(percent) {
  if (percent >= 86) return { mark: 5, label: "A'lo" };
  if (percent >= 71) return { mark: 4, label: "Yaxshi" };
  if (percent >= 56) return { mark: 3, label: "Qoniqarli" };
  return { mark: 2, label: "Qayta tayyorlaning" };
}

export function interviewVerdict(score) {
  if (score >= 8.5) return { label: "Taklif olishga tayyorsiz", tone: "good" };
  if (score >= 7) return { label: "Yaxshi, ozgina mustahkamlang", tone: "good" };
  if (score >= 5) return { label: "O'rtacha, mashqni davom ettiring", tone: "mid" };
  return { label: "Avval asoslarni takrorlang", tone: "low" };
}

export const normalize = (text) => text.toLowerCase().replace(/[‘’ʻʼ`´]/g, "'");

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// So'z boshidan qidiriladi, chunki o'zbek tilida qo'shimchalar oxiriga qo'shiladi.
// (scripts/build_learn.py dagi hit() bilan bir xil qoida)
export function keywordPattern(keyword) {
  const kw = normalize(keyword.trim());
  if (!/^[a-z0-9']/.test(kw)) return new RegExp(escapeRegex(kw), "g");
  const tail = kw.length <= 2 ? "(?:ni|ning|ga|da|dan|si|lar|li)?(?![a-z0-9'])" : "";
  return new RegExp(`(?<![a-z0-9'])${escapeRegex(kw)}${tail}`, "g");
}

export function keywordGrade(answer, groups) {
  const text = normalize(answer);
  const missed = groups.filter((group) => !group.some((kw) => keywordPattern(kw).test(text)));
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  let score = groups.length ? Math.round((10 * (groups.length - missed.length)) / groups.length) : 0;
  // Juda qisqa javob to'liq ball ololmaydi
  if (words < 5) score = Math.min(score, 3);
  else if (words < 15) score = Math.min(score, 6);
  return { score, missed, covered: groups.length - missed.length, total: groups.length, source: "keywords" };
}

// Namunaviy javobda aytilmay qolgan fikrlarni belgilab beradi.
export function markMissed(reference, missed) {
  const text = normalize(reference);
  const ranges = [];
  for (const kw of missed.flat()) {
    const pattern = keywordPattern(kw);
    let match;
    while ((match = pattern.exec(text))) {
      let end = match.index + match[0].length;
      while (/[a-z0-9']/.test(text[end] ?? "")) end += 1;
      ranges.push([match.index, end]);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const parts = [];
  let cursor = 0;
  for (const [start, end] of ranges) {
    if (end <= cursor) continue;
    const from = Math.max(start, cursor);
    if (from > cursor) parts.push({ text: reference.slice(cursor, from), mark: false });
    parts.push({ text: reference.slice(from, end), mark: true });
    cursor = end;
  }
  if (cursor < reference.length) parts.push({ text: reference.slice(cursor), mark: false });
  return parts;
}
