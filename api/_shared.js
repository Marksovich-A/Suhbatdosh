// Ikkala API uchun umumiy tekshiruvlar. "_" bilan boshlangani uchun alohida endpoint emas.

const hits = new Map();

// IP bo'yicha oddiy cheklov (server qayta ishga tushsa nollanadi)
function limited(ip, limit, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > limit;
}

export function readBody(body) {
  if (typeof body !== "string") return body || {};
  try {
    return JSON.parse(body || "{}");
  } catch {
    return {};
  }
}

// So'rov yaroqli bo'lsa tanasini qaytaradi, aks holda javobni o'zi yuboradi.
export async function allow(req, res, { limit }) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Faqat POST." });
    return null;
  }
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: "Serverda GEMINI_API_KEY sozlanmagan." });
    return null;
  }
  // Cheklov kod tekshiruvidan oldin turadi: kirish kodini sinab topib bo'lmasin
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "?").split(",")[0].trim();
  if (limited(`${req.url}:${ip}`, limit)) {
    res.status(429).json({ error: "Juda ko'p so'rov. 10 daqiqadan keyin urinib ko'ring." });
    return null;
  }
  const body = readBody(req.body);
  if (process.env.ACCESS_CODE && body.access !== process.env.ACCESS_CODE) {
    res.status(401).json({ error: "Kirish kodi noto'g'ri. Sozlamalarda kiriting." });
    return null;
  }
  return body;
}
