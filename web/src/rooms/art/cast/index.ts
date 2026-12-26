import { BUILDER } from "../builder";
import type { Look } from "../types";
import { APPLIER } from "./applier";
import { AUDITOR } from "./auditor";
import { CAPTURER } from "./capturer";
import { CONTROLLER } from "./controller";
import { CRITIC } from "./critic";
import { DIRECTOR } from "./director";
import { DOCUMENTER } from "./documenter";
import { HELPER } from "./helper";
import { JUDGE } from "./judge";
import { OWNER_STEPS } from "./owner-steps";
import { PRODUCER } from "./producer";
import { REVIEWER } from "./reviewer";
import { SICKO } from "./sicko";
import { SKETCHER } from "./sketcher";

/** Every character, in the order of the sheet's rows. The helper stands for a run signed with any other name. */
export const CAST: readonly Look[] = [
  BUILDER,
  CONTROLLER,
  AUDITOR,
  OWNER_STEPS,
  CAPTURER,
  DIRECTOR,
  SKETCHER,
  JUDGE,
  CRITIC,
  SICKO,
  PRODUCER,
  DOCUMENTER,
  REVIEWER,
  APPLIER,
  HELPER,
];
