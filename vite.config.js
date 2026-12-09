import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { apiDev } from "./scripts/dev-api.mjs";

export default defineConfig(({ mode }) => {
  // .env dagi kalitlar faqat Node tomondagi /api kodiga beriladi, brauzerga emas
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return { plugins: [react(), apiDev()] };
});
