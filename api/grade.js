// POST /api/grade — yozma javobni Gemini bilan baholaydi.
import { allow } from "./_shared.js";
import { gradingPrompt, normalizeGrade } from "../src/lib/prompt.js";

export default async function handler(req, res) {
  const body = await allow(req, res, { limit: 60 });
  if (!body) return;

  const clip = (value, max) => String(value || "").slice(0, max);
  const input = {
    levelName: clip(body.levelName, 40),
    question: clip(body.question, 500),
    reference: clip(body.reference, 2000),
    answer: clip(body.answer, 3000),
  };
  if (!input.question || !input.answer) return res.status(400).json({ error: "Savol yoki javob yo'q." });

  const model = process.env.GEMINI_TEXT_MODEL || "gemini-flash-latest";
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: gradingPrompt(input) }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) return res.status(502).json({ error: data.error?.message || "Gemini javob bermadi." });

  try {
    const text = data.candidates[0].content.parts.map((part) => part.text || "").join("");
    return res.status(200).json(normalizeGrade(JSON.parse(text)));
  } catch {
    return res.status(502).json({ error: "AI javobini o'qib bo'lmadi." });
  }
}
