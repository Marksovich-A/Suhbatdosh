// Darajalar: zinapoya tartibida.
export const LEVELS = [
  {
    id: "junior",
    tag: "KJ",
    learnPrefix: "jl-",
    name: "Kiruvchi Junior",
    color: "#3fd9c8",
    sticker: "sprout",
    about: "Birinchi ish uchun asoslar",
    sections: { hr: "Tanishuv va HR", htmlcss: "HTML va CSS", js: "JavaScript", react: "React", case: "Amaliy vaziyat" },
  },
  {
    id: "strong",
    tag: "SJ",
    learnPrefix: "sl-",
    name: "Strong Junior",
    color: "#93acff",
    sticker: "rocket",
    about: "Vazifani mustaqil oxiriga yetkazish",
    sections: { hr: "Tanishuv va HR", htmlcss: "HTML va CSS", js: "JavaScript", react: "React", case: "Amaliy vaziyat" },
  },
  {
    id: "middle",
    tag: "Md",
    learnPrefix: "ml-",
    name: "Middle",
    color: "#ffc247",
    sticker: "bolt",
    about: "Xususiyatni boshidan oxirigacha olib borish",
    sections: { hr: "Tanishuv va HR", htmlcss: "Brauzer va CSS", js: "JavaScript va TS", react: "React va ekotizim", case: "Amaliy vaziyat" },
  },
  {
    id: "senior",
    tag: "Sr",
    learnPrefix: "xl-",
    name: "Senior",
    color: "#ff7d6b",
    sticker: "crown",
    about: "Arxitektura va yetakchilik",
    sections: { hr: "HR va yetakchilik", htmlcss: "Platforma va tezlik", js: "JavaScript va TS", react: "React va arxitektura", case: "System design" },
  },
];

export const SECTIONS = ["hr", "htmlcss", "js", "react", "case"];

export const levelById = Object.fromEntries(LEVELS.map((level) => [level.id, level]));
