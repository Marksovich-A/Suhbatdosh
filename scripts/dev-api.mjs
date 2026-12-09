// `npm run dev` paytida /api funksiyalarini ham ishga tushiradi (Vercel'dagidek).
// /api ichidagi kodni o'zgartirsangiz, dev serverni qayta ishga tushiring.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROUTES = { "/api/token": "api/token.js", "/api/grade": "api/grade.js" };

export function apiMiddleware(root) {
  return async (req, res, next) => {
    const file = ROUTES[req.url.split("?")[0]];
    if (!file) return next();

    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.end(JSON.stringify(data));
      return res;
    };

    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 100_000) return res.status(413).json({ error: "So'rov juda katta." });
        chunks.push(chunk);
      }
      req.body = Buffer.concat(chunks).toString("utf8");
      const { default: handler } = await import(pathToFileURL(resolve(root, file)).href);
      await handler(req, res);
    } catch (error) {
      console.error(error);
      if (!res.writableEnded) res.status(500).json({ error: "Server xatosi. Terminalni tekshiring." });
    }
  };
}

export function apiDev() {
  return {
    name: "suhbatdosh-api",
    configureServer(server) {
      server.middlewares.use(apiMiddleware(server.config.root));
    },
  };
}
