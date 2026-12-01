import preset from "./vendor/house-style/knip.json" with { type: "json" };

export default {
  ...preset,
  workspaces: { ".": { entry: ["scripts/*.{js,mjs,ts}"] } },
};
