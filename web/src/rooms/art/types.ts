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

type Facing = "toward" | "away" | "down";

/** The body shared by every character. Digits are slots that a look fills with its own colours. */
export interface Pose {
  name: string;
  grid: Grid;
  facing: Facing;
  head: Point;
  /** Which drawing of the carried thing goes with this pose, and where. Absent, the hands are empty. */
  hand?: { item: string; at: Point };
  /** Sits on the floor, so it is shorter than the standing poses. */
  low?: true;
}

export interface Look {
  name: string;
  slots: Readonly<Record<string, string>>;
  head: Readonly<Record<Facing, Grid>>;
  hat: Readonly<Record<Facing, Placement>>;
  hand: Readonly<Record<string, Grid>>;
}
