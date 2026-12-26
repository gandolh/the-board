import { BAY_WINDOW } from "./objects/bay-window";
import { BLACKBOARD } from "./objects/blackboard";
import { BOOK_TROLLEY } from "./objects/book-trolley";
import { CABINET } from "./objects/cabinet";
import { CALENDAR } from "./objects/calendar";
import { CARD_INDEX } from "./objects/card-index";
import { COMPUTER } from "./objects/computer";
import { GATE } from "./objects/gate";
import { JUKEBOX } from "./objects/jukebox";
import { LUNAR_ROVER } from "./objects/lunar-rover";
import { MARKET_STALL } from "./objects/market-stall";
import { MODEL_HOUSE } from "./objects/model-house";
import { ORANGE_TREE } from "./objects/orange-tree";
import { PEGBOARD } from "./objects/pegboard";
import { PRINTING_PRESS } from "./objects/printing-press";
import { PRISM } from "./objects/prism";
import { READING_CHAIR } from "./objects/reading-chair";
import { SERVER_RACK } from "./objects/server-rack";
import { SHOP_WINDOW } from "./objects/shop-window";
import { TICKET_COUNTER } from "./objects/ticket-counter";
import { VAULT_DOOR } from "./objects/vault-door";
import { WRITING_DESK } from "./objects/writing-desk";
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
  newspapper: PRINTING_PRESS,
  orangery: ORANGE_TREE,
  satchel: WRITING_DESK,
  "presentation-sites": SHOP_WINDOW,
  shelfmark: CARD_INDEX,
  gatehouse: GATE,
  almanac: CALENDAR,
  wzd_auth: VAULT_DOOR,
  wicket: TICKET_COUNTER,
  "just-a-bot": JUKEBOX,
  "comercial-website": MARKET_STALL,
  "3D-sandbox": MODEL_HOUSE,
  "scoala-ramna-theme": BLACKBOARD,
  "master-thesis-research": LUNAR_ROVER,
};
