// Muhitga bog'liq hamma narsa shu yerda: saqlash, AI baholash va ovoz.
// Bu fayl o'z saytingiz uchun (localStorage, /api funksiyalari, brauzer ovozi, Gemini Live).
import { startLive } from "./live";

const KEY = "suhbatdosh:v1";
const Recognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

const features = {
  ai: true,
  speak: typeof window !== "undefined" && "speechSynthesis" in window,
  dictate: Boolean(Recognition),
};

const DICTATION_ERRORS = {
  "not-allowed": "Mikrofonga ruxsat berilmadi.",
  "audio-capture": "Mikrofon topilmadi.",
  network: "Ovozni tanish uchun internet kerak.",
};

const platform = {
  name: "web",
  storageNote: "Natijalar shu brauzerning o'zida saqlanadi.",
  aiName: "Gemini",
  live: startLive,

  features: () => features,
  subscribe: () => () => {},

  loadLocal() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  },

  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Brauzer saqlashga ruxsat bermasa, ilova xotirada ishlayveradi
    }
  },

  connect(onRemote) {
    const onStorage = (event) => {
      if (event.key === KEY && event.newValue) onRemote(JSON.parse(event.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  },

  async grade(payload) {
    const res = await fetch("/api/grade", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server xatosi (${res.status})`);
    return data;
  },

  speak(text, lang = "uz-UZ") {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang.slice(0, 2)));
    if (voice) utterance.voice = voice;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    return Promise.resolve();
  },

  stopSpeaking() {
    window.speechSynthesis?.cancel();
  },

  // Foydalanuvchi tugmani bosgan zahoti chaqiriladi; to'xtatish funksiyasini qaytaradi.
  dictate({ lang, onFinal, onPartial, onEnd, onError }) {
    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let partial = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) onFinal(result[0].transcript.trim());
        else partial += result[0].transcript;
      }
      onPartial(partial);
    };
    recognition.onerror = (event) => {
      if (event.error !== "no-speech" && event.error !== "aborted") {
        onError(DICTATION_ERRORS[event.error] || "Ovozni tanib bo'lmadi.");
      }
    };
    recognition.onend = onEnd;
    recognition.start();
    return () => recognition.stop();
  },
};

export default platform;
