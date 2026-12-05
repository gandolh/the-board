import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import { themeBoot } from "./vendor/theme/theme-vite.js";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function devProxy(env: Record<string, string>): Record<string, ProxyOptions> {
  const publicOrigin = env.PUBLIC_ORIGIN || "http://localhost:5178";
  return {
    "/brief-board-api": {
      target: `http://127.0.0.1:${env.PORT || 8806}`,
      rewrite: (url) => url.replace(/^\/brief-board-api(?=\/|\?|$)/, "") || "/",
      configure: (proxy) => {
        proxy.on("proxyReq", (proxyReq, req) => {
          const { origin, host } = req.headers;
          if (typeof origin === "string" && typeof host === "string" && origin === `http://${host}`) {
            proxyReq.setHeader("origin", publicOrigin);
          }
        });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, REPO_ROOT, "");
  const rawBase = process.env.BRIEF_BOARD_BASE || env.BRIEF_BOARD_BASE || "/brief-board/";
  const base = `${rawBase.replace(/\/+$/, "")}/`;

  return {
    base,
    plugins: [react(), tailwindcss(), themeBoot({ app: "brief-board", carryOverBareKey: true })],
    server: { port: 5178, strictPort: true, proxy: devProxy(env) },
    preview: { port: 4178, strictPort: true, proxy: devProxy(env) },
  };
});
