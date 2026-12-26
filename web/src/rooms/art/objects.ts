import { BAY_WINDOW } from "./objects/bay-window";
import { BOOK_TROLLEY } from "./objects/book-trolley";
import { CABINET } from "./objects/cabinet";
import { COMPUTER } from "./objects/computer";
import { PEGBOARD } from "./objects/pegboard";
import { PRISM } from "./objects/prism";
import { READING_CHAIR } from "./objects/reading-chair";
import { SERVER_RACK } from "./objects/server-rack";
import type { Drawing } from "./types";

/** Whose room shows which object. A project is spelled as the board spells it; one that isn't here shows the crate. */
export const OBJECTS: Readonly<Record<string, Drawing>> = {
  "game-engine": CABINET,
  "prism-rust": PRISM,
  imbatranimOS: COMPUTER,
  oriel: BAY_WINDOW,
  Readarr: BOOK_TROLLEY,
  atrium: READING_CHAIR,
  "vps-deploy": SERVER_RACK,
  "my-personal-skills": PEGBOARD,
};
