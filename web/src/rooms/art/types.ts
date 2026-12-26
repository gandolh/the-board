/** One string per row and one character per art pixel: a palette key, or "." where nothing is drawn. */
export type Grid = readonly string[];

export type Point = readonly [x: number, y: number];

interface Swatch {
  name: string;
  /** `#rrggbb`, or `#rrggbbaa` for a see-through shadow. */
  day: string;
  night: string;
  /** A window, a lamp or a screen: it gives light at night, so the muted-colour rule doesn't hold it. */
  lit?: true;
}

export type Palette = Readonly<Record<string, Swatch>>;

/** One picture on the sheet. `anchor` is the pixel that stands on the floor point the picture is placed at. */
export interface Frame {
  name: string;
  grid: Grid;
  anchor: Point;
  /** Pixels that may stand alone, such as a spark. */
  alone?: readonly Point[];
}

export interface Placement {
  grid: Grid;
  at: Point;
}

/** A project's object. `busy` is a second look of a part of it, which comes and goes while somebody works on it. */
export interface Drawing extends Pick<Frame, "grid" | "anchor"> {
  busy?: Placement;
}

export type Facing = "toward" | "away" | "down";

/** The body shared by every character. Some letters are slots that a look fills with its own colours. */
export interface Pose {
  name: string;
  grid: Grid;
  facing: Facing;
  head: Point;
  /** The left pixel of the hand that carries the character's thing. Absent, the thing is put away. */
  carries?: Point;
  /** Which drawing of the thing at work goes with this pose, and where. */
  hand?: { item: string; at: Point };
  /** Drawn last: what everybody holds in this pose, such as the mug, or what comes with it, such as a flash. */
  holds?: Placement;
  /** Sits, so it is shorter than the standing poses. */
  low?: true;
}

/** One character: its colours, and what is drawn over the shared body. Every `at` of a hat or a skirt is from the head. */
export interface Look {
  name: string;
  slots: Readonly<Record<string, string>>;
  head: Readonly<Record<Facing, Grid>>;
  /** A hat or hair, and what goes round the neck. Without a `down`, the sleeping head wears the one of `toward`. */
  hat: Readonly<Record<"toward" | "away", Placement> & Partial<Record<"down", Placement>>>;
  /** Hangs over the legs while the character stands: a robe, an apron. */
  skirt?: Placement;
  /** The thing in the hand, from the hand's left pixel. Seen from behind, it is turned round. */
  carries?: Placement;
  /** What it does at a project's object, after the poses that everybody has. */
  work?: readonly Pose[];
  hand?: Readonly<Record<string, Grid>>;
}
