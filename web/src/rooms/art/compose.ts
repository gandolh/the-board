import type { Shell } from "./shell";
import type { Frame, Grid, Look, Placement, Point, Pose } from "./types";

export function stack(width: number, height: number, layers: readonly Placement[]): Grid {
  const rows = Array.from({ length: height }, () => Array.from({ length: width }, () => "."));
  for (const { grid, at } of layers) {
    grid.forEach((row, dy) => {
      [...row].forEach((key, dx) => {
        const target = rows[at[1] + dy];
        const x = at[0] + dx;
        if (key !== "." && target?.[x] !== undefined) target[x] = key;
      });
    });
  }
  return rows.map((row) => row.join(""));
}

/** What a slot wears when the look doesn't say: a plain sleeve down to the hand, and a waist like the trim. */
const PLAIN: Readonly<Record<string, string>> = { 0: "4", A: "4", B: "5", D: "3" };

function dress(name: string, grid: Grid, slots: Look["slots"]): Grid {
  return grid.map((row) =>
    row.replace(/[\dABD]/g, (slot) => {
      const key = slots[slot] ?? slots[PLAIN[slot] ?? ""];
      if (key === undefined) throw new Error(`${name}: no colour for slot ${slot}`);
      return key;
    }),
  );
}

/** Turned round about the middle of a hand, which is two pixels wide. */
function turnedInHand({ grid, at: [x, y] }: Placement): Placement {
  const width = grid[0]?.length ?? 0;
  return { grid: grid.map((row) => [...row].reverse().join("")), at: [2 - x - width, y] };
}

/**
 * One character's look on every pose of the shared body and on its own at work: body, skirt, head and hat, then the
 * thing in the hand.
 */
export function characterFrames(
  shared: readonly Pose[],
  look: Look,
  anchor: Point,
  { empty = false }: { empty?: boolean } = {},
): Frame[] {
  return posesOf(shared, look).map((pose) => {
    const name = `${look.name}/${pose.name}`;
    const layers: Placement[] = [{ grid: pose.grid, at: [0, 0] }];
    const put = ({ grid, at }: Placement, from: Point) => {
      layers.push({ grid, at: [from[0] + at[0], from[1] + at[1]] });
    };
    if (look.skirt && !pose.low) put(look.skirt, pose.head);
    layers.push({ grid: look.head[pose.facing], at: pose.head });
    put(look.hat[pose.facing] ?? look.hat.toward, pose.head);
    if (pose.hand && !empty) {
      const thing = look.hand?.[pose.hand.item];
      if (!thing) throw new Error(`${name}: nothing drawn for ${pose.hand.item}`);
      layers.push({ grid: thing, at: pose.hand.at });
    }
    if (pose.carries && look.carries && !empty) {
      put(pose.facing === "away" ? turnedInHand(look.carries) : look.carries, pose.carries);
    }
    if (pose.holds && !empty) layers.push(pose.holds);
    const dressed = layers.map((layer) => ({ ...layer, grid: dress(name, layer.grid, look.slots) }));
    return { name, grid: stack(pose.grid[0]?.length ?? 0, pose.grid.length, dressed), anchor };
  });
}

export function posesOf(shared: readonly Pose[], { work = [] }: Pick<Look, "work">): readonly Pose[] {
  return [...shared, ...work];
}

interface Art {
  shells: readonly Shell[];
  props: readonly Frame[];
  poses: readonly Pose[];
  looks: readonly Look[];
  standsAt: Point;
}

/** Every picture that goes on the sheet. A character's frames follow each other in the order of the poses. */
export function allFrames({ shells, props, poses, looks, standsAt }: Art): Frame[] {
  return [
    ...looks.flatMap((look) => characterFrames(poses, look, standsAt)),
    ...shells.map(({ name, width, height, anchor, parts }) => {
      const fromCorner = parts.map(({ grid, at: [x, y] }) => ({ grid, at: [x + anchor[0], y + anchor[1]] as const }));
      return { name, grid: stack(width, height, fromCorner), anchor };
    }),
    ...props,
  ];
}
