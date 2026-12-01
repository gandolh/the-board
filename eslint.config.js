import { houseStyle } from "./vendor/house-style/eslint.config.js";

export default [
  ...houseStyle({
    root: import.meta.dirname,
    web: "web/src",
    tailwind: { css: "web/src/styles/index.css", order: true },
    server: "server/src",
    scripts: ["scripts"],
    console: ["cli/src/index.ts", "server/src/server.ts", "server/src/seed.ts"],
    typed: { allowDefaultProject: ["scripts/*.ts"] },
    env: ["**/config.ts", "cli/src/index.ts"],
    ignores: ["data/**"],
  }),
];
