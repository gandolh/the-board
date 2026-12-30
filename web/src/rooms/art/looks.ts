import { CAST, characterFrames, POSES, sceneFrames, STANDS_AT, type Look } from "../../../vendor/sprites/sprites.js";
import { LOUNGE_PLACES } from "./places";
import type { Frame } from "./types";

/** Who is on the sheets: everybody with a desk in the lounge, and the helper. The library may draw more people. */
export const LOOKS: readonly Look[] = CAST.filter(({ name }) => name === "helper" || name in LOUNGE_PLACES.desks);

/**
 * A character's row on the second sheet: the picture it rests on, its scenes, and its gesture. Two of these are on the
 * first sheet too, so that one strip of pictures plays the whole loop.
 */
export function workFrames(look: Look): Frame[] {
  const own = characterFrames(POSES, look, STANDS_AT);
  const named = (pose: RegExp) => own.filter(({ name }) => pose.test(name));
  return [...named(/\/stand$/), ...sceneFrames(look, STANDS_AT), ...named(/\/work\d$/)];
}
