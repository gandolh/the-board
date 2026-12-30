// sprites 1.2.0, built from the libraries repository (packages/sprites/).
// MIT licensed; see LICENSE beside this file. Do not edit a vendored copy: vendor a newer build over it.
/** One string per row and one character per art pixel: a palette key, or "." where nothing is drawn. */
type Grid = readonly string[];
/** A pixel, counted from the upper left corner. */
type Point = readonly [x: number, y: number];
interface Swatch {
    name: string;
    /** `#rrggbb`, or `#rrggbbaa` for a see-through shadow. */
    day: string;
    night: string;
    /** A window, a lamp or a screen: it gives light at night, so the muted-colour rule doesn't hold it. */
    lit?: true;
}
/** The colours by their key, one character each. */
type Palette = Readonly<Record<string, Swatch>>;
/** One finished picture. `anchor` is the pixel that stands on the floor point the picture is placed at. */
interface Frame {
    name: string;
    grid: Grid;
    anchor: Point;
    /** Pixels that may stand alone, such as a spark. */
    alone?: readonly Point[];
}
/** A grid and where its upper left pixel goes. */
interface Placement {
    grid: Grid;
    at: Point;
}
/** To the lower right, to the upper right, bent over asleep, or to the lower right with a look up. */
type Facing = "toward" | "away" | "down" | "up";
/** The body shared by every character. Some letters are slots that a look fills with its own colours. */
interface Pose {
    name: string;
    grid: Grid;
    facing: Facing;
    /** Where the head's upper left pixel goes. */
    head: Point;
    /** The left pixel of the hand that carries the character's thing. Absent, the thing is put away. */
    carries?: Point;
    /** Which drawing of the thing at work goes with this pose, and where. */
    hand?: {
        item: string;
        at: Point;
    };
    /** Drawn last: what everybody holds in this pose, such as the mug, or what comes with it, such as a flash. */
    holds?: Placement;
    /** Sits, so it is shorter than the standing poses. */
    low?: true;
}
/** One character: its colours, and what is drawn over the shared body. Every `at` of a hat or a skirt is from the head. */
interface Look {
    name: string;
    /**
     * The palette key for each slot of the body: 1 and 2 the top and its shade, 3 its trim down the front, D the band at
     * the waist, 4 and 5 the sleeves, 0 a band on the sleeve, A and B the forearms, 6 and 7 the legs (7 is the far one),
     * 8 the shoes, 9 the hands. Left out, 0 and A take 4, B takes 5 and D takes 3: a plain sleeve down to the hand, and
     * a waist like the trim.
     */
    slots: Readonly<Record<string, string>>;
    /** Without an `up`, the head that looks up is the one of `toward`. */
    head: Readonly<Record<Exclude<Facing, "up">, Grid> & Partial<Record<"up", Grid>>>;
    /** A hat or hair, and what goes round the neck. Without a `down` or an `up`, the head wears the one of `toward`. */
    hat: Readonly<Record<"toward" | "away", Placement> & Partial<Record<"down" | "up", Placement>>>;
    /** Hangs over the legs while the character stands: a robe, an apron. */
    skirt?: Placement;
    /** The thing in the hand, from the hand's left pixel. Seen from behind, it is turned round. */
    carries?: Placement;
    /** The pictures of its gesture at work, after the poses that everybody has. */
    work?: readonly Pose[];
    /** Its gesture and the scenes of its trade. `repertoireOf` adds the three that everybody has. */
    scenes?: Repertoire;
    /** The pictures of the scenes of its trade. */
    scenePoses?: readonly Pose[];
    /** The drawings of the thing at work and in a scene, by the `item` that a pose names. */
    hand?: Readonly<Record<string, Grid>>;
}
/** A picture, by the name of its pose, and how many milliseconds it stays. */
type Step = readonly [pose: string, ms: number];
/**
 * A few pictures that show one thing being done. The first one shows it alone, because that one stays when nothing
 * moves. Its frames are `<look>/<pose>`: `sceneFrames` gives them, and `characterFrames` those of a gesture.
 */
interface Scene {
    name: string;
    steps: readonly Step[];
}
/** One character's scenes. The names are `gesture`, those of its trade, then `think`, `ask` and `cheer`. */
type Repertoire = readonly Scene[];
/**
 * What somebody may be doing, for every screen that shows it. A screen maps what it knows to these, and leaves out what
 * it can't know: nobody is shown asking or done on a guess. `think`, `ask` and `cheer` are the scenes for `think`, `ask`
 * and `done`, the others of a repertoire are for `work`, and the pose `asleep` is for `sleep`.
 */
type Activity = "idle" | "think" | "work" | "ask" | "wait" | "done" | "fail" | "sleep";

/** The pixel of a 32x32 frame that stands on the floor point. In a frame turned to the left it is 15,29. */
declare const STANDS_AT: Point;
/** What everybody does: standing, two walks of four steps, asleep, then sitting, the mug and the paper. */
declare const POSES: readonly Pose[];

/** A hard hat, a work vest with grey bands and a hammer. */
declare const BUILDER: Look;

/** A cap worn backwards and a camera. */
declare const CAPTURER: Look;

/** Every character, in an order that a consumer's sheet may follow. The helper stands for an agent of any other type. */
declare const CAST: readonly Look[];

/** The look for an agent's type: its own where the cast has it, the researcher for `Explore`, the helper for the rest. */
declare function characterOf(type: string): Look;

/** What is wrong with a palette, a line for each: a 33rd colour, a value that isn't hex, a strong colour that isn't lit. */
declare function checkPalette(palette: Palette): string[];
/** What is wrong with a frame, a line for each: an unknown colour, a row of another length, a pixel that stands alone. */
declare function checkFrame({ name, grid, alone }: Frame, palette: Palette): string[];
/**
 * What is wrong with one character's frames, a line for each: a pose off the floor row of the first, or one that is over
 * a pixel taller or shorter and isn't `low`. Give it the figure alone (`empty`): a raised hammer makes nobody taller.
 */
declare function checkCharacter(character: string, frames: readonly (Pick<Pose, "name" | "low"> & {
    grid: Grid;
})[], palette: Palette): string[];

/**
 * A picture of `width` by `height` with the layers laid over each other, the later ones on top. A "." covers nothing,
 * and what falls outside is cut off.
 */
declare function stack(width: number, height: number, layers: readonly Placement[]): Grid;
/**
 * One character's look on every pose of the shared body and on its own at work: body, skirt, head and hat, then the
 * thing in the hand. The frames are named `<look>/<pose>`. With `empty`, the hands hold nothing, which is how
 * `checkCharacter` wants them. Throws when the look has no colour for a slot or no drawing for a thing that a pose names.
 */
declare function characterFrames(shared: readonly Pose[], look: Look, anchor: Point, { empty }?: {
    empty?: boolean;
}): Frame[];
/** The shared poses, then the look's own at work: the order of `characterFrames`. */
declare function posesOf(shared: readonly Pose[], { work }: Pick<Look, "work">): readonly Pose[];

/**
 * Every colour, once by day and once by night. 32 at most.
 *
 * A strong red, amber or green means a status on the screens that show these people, so everything but a light keeps
 * to muted colours. Two keys may share a day value: `o`, `O` and `e` are a floor and a wall where a lamp shines on them
 * at night.
 */
declare const PALETTE: Palette;

/** Everything a character has to play: its gesture, the scenes of its trade, then `think`, `ask` and `cheer`. */
declare function repertoireOf({ scenes }: Pick<Look, "scenes">): Repertoire;
/**
 * The pictures of a character's scenes, those that everybody has first. The gesture's are not among them: they are at the
 * end of `characterFrames`. A picture may be wider than 32, to the right. The floor point is where it is in the others.
 */
declare function sceneFrames(look: Look, anchor: Point, options?: {
    empty?: boolean;
}): Frame[];

export { BUILDER, CAPTURER, CAST, PALETTE, POSES, STANDS_AT, characterFrames, characterOf, checkCharacter, checkFrame, checkPalette, posesOf, repertoireOf, sceneFrames, stack };
export type { Activity, Facing, Frame, Grid, Look, Palette, Placement, Point, Pose, Repertoire, Scene, Step };
