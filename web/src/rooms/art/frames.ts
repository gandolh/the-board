// Written by scripts/bake-rooms.mjs. Change a grid and run `npm run bake:rooms`.
export const SHEET = { w: 384, h: 178 } as const;

export const FRAMES = {
  "brief-builder/stand": { x: 0, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/toward1": { x: 32, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/toward2": { x: 64, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/toward3": { x: 96, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/toward4": { x: 128, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/away1": { x: 160, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/away2": { x: 192, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/away3": { x: 224, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/away4": { x: 256, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/work1": { x: 288, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/work2": { x: 320, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "brief-builder/asleep": { x: 352, y: 0, w: 32, h: 32, ax: 16, ay: 29 },
  "room/shell": { x: 0, y: 33, w: 200, h: 145, ax: 100, ay: 43 },
  "prop/rug": { x: 201, y: 33, w: 95, h: 48, ax: 41, ay: 0 },
  "object/game-engine": { x: 297, y: 33, w: 32, h: 47, ax: 17, ay: 40 },
  "prop/lamp": { x: 330, y: 33, w: 20, h: 42, ax: 10, ay: 39 },
  "prop/plant": { x: 351, y: 33, w: 22, h: 30, ax: 10, ay: 29 },
  "prop/crate": { x: 351, y: 64, w: 28, h: 28, ax: 14, ay: 20 },
  "prop/shelf": { x: 297, y: 81, w: 30, h: 28, ax: 0, ay: 34 },
} as const;
