// POST /api/token — Gemini Live uchun bir martalik token beradi.
// GEMINI_API_KEY faqat serverda turadi va brauzerga yuborilmaydi.
import { allow } from "./_shared.js";
import { SECTIONS, levelById } from "../src/lib/levels.js";
import junior from "../public/data/learn-junior.json" with { type: "json" };
import strong from "../public/data/learn-strong.json" with { type: "json" };
import middle from "../public/data/learn-middle.json" with { type: "json" };
import senior from "../public/data/learn-senior.json" with { type: "json" };

const BANK = { junior, strong, middle, senior };
const VOICES = ["Kore", "Puck", "Charon", "Aoede", "Fenrir", "Leda"];

function instruction({ level, lang, name }) {
  const info = levelById[level];
  const plan = SECTIONS.map((section) => {
    const pool = BANK[level].items.filter((item) => item.s === section);
    const picked = pool.sort(() => Math.random() - 0.5).slice(0, 2);
    return `- ${info.sections[section]}: ${picked.map((item) => item.q).join(" | ")}`;
  }).join("\n");

  const language =
    lang === "en-US"
      ? "Speak English. The candidate practises interviewing in English, so use clear and simple sentences."
      : "O'zbek tilida gapiring. Texnik atamalarni inglizcha aytish mumkin.";

  return `Siz "Suhbatdosh" ilovasidagi mehribon, lekin talabchan frontend suhbat oluvchisiz va o'qituvchisiz.
${language}
Nomzod: ${name || "ismi aytilmagan"}. Daraja: ${info.name}.

Suhbat rejasi (har qismdan ikkitagacha savol, tartib bilan):
${plan}

Qoidalar:
- Bir safar faqat bitta savol bering va javobni kuting.
- Har javobdan keyin 2-3 gapda fikr bildiring: nima yaxshi, nima yetishmadi, to'g'ri tushuntirish.
- Nomzod bilmasa, oddiy misol bilan o'rgating va davom eting.
- Gaplaringiz qisqa bo'lsin: bu ovozli suhbat.
- Hamma qism tugaganda yoki nomzod yakunlashni so'raganda save_result funksiyasini chaqiring, keyin qisqa xayrlashing.
- Faqat nomzod javob bergan qismlarni baholang.`;
}

const SAVE_RESULT = {
  name: "save_result",
  description: "Suhbat yakunida baholarni saqlaydi",
  parameters: {
    type: "OBJECT",
    properties: {
      overall: { type: "NUMBER", description: "Umumiy ball, 0 dan 10 gacha" },
      parts: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: { name: { type: "STRING" }, score: { type: "NUMBER" } },
          required: ["name", "score"],
        },
      },
      recommendations: { type: "STRING", description: "Nimani o'rganish kerakligi, 2-3 gap" },
    },
    required: ["overall", "parts", "recommendations"],
  },
};

export default async function handler(req, res) {
  const body = await allow(req, res, { limit: 10 });
  if (!body) return;

  const { level, lang, name, voice } = body;
  if (!BANK[level]) return res.status(400).json({ error: "Daraja noto'g'ri." });

  const now = Date.now();
  const setup = {
    model: `models/${process.env.GEMINI_LIVE_MODEL || "gemini-4-live"}`,
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES.includes(voice) ? voice : "Kore" } } },
    },
    systemInstruction: { parts: [{ text: instruction({ level, lang, name: String(name || "").slice(0, 40) }) }] },
    tools: [{ functionDeclarations: [SAVE_RESULT] }],
    inputAudioTranscription: {},
    outputAudioTranscription: {},
  };

  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      uses: 1,
      expireTime: new Date(now + 30 * 60_000).toISOString(),
      newSessionExpireTime: new Date(now + 2 * 60_000).toISOString(),
      bidiGenerateContentSetup: setup,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.name) {
    return res.status(502).json({ error: data.error?.message || "Gemini token bermadi." });
  }
  return res.status(200).json({ token: data.name });
}
