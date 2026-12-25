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

function dress(name: string, grid: Grid, slots: Look["slots"]): Grid {
  return grid.map((row) =>
    row.replace(/\d/g, (slot) => {
      const key = slots[slot];
      if (key === undefined) throw new Error(`${name}: no colour for slot ${slot}`);
      return key;
    }),
  );
}

/** One character's look on every pose of the shared body: body, head, hat, then the thing in the hand. */
export function characterFrames(
  poses: readonly Pose[],
  look: Look,
  anchor: Point,
  { empty = false }: { empty?: boolean } = {},
): Frame[] {
  return poses.map((pose) => {
    const name = `${look.name}/${pose.name}`;
    const [x, y] = pose.head;
    const hat = look.hat[pose.facing];
    const layers: Placement[] = [
      { grid: pose.grid, at: [0, 0] },
      { grid: look.head[pose.facing], at: pose.head },
      { grid: hat.grid, at: [x + hat.at[0], y + hat.at[1]] },
    ];
    if (pose.hand && !empty) {
      const thing = look.hand[pose.hand.item];
      if (!thing) throw new Error(`${name}: nothing drawn for ${pose.hand.item}`);
      layers.push({ grid: thing, at: pose.hand.at });
    }
    const dressed = layers.map((layer) => ({ ...layer, grid: dress(name, layer.grid, look.slots) }));
    return { name, grid: stack(pose.grid[0]?.length ?? 0, pose.grid.length, dressed), anchor };
  });
}

interface Art {
  shell: { name: string; width: number; height: number; anchor: Point; parts: readonly Placement[] };
  props: readonly Frame[];
  poses: readonly Pose[];
  looks: readonly Look[];
  standsAt: Point;
}

/** Every picture that goes on the sheet. A character's frames follow each other in the order of the poses. */
export function allFrames({ shell, props, poses, looks, standsAt }: Art): Frame[] {
  const { name, width, height, anchor, parts } = shell;
  const fromCorner = parts.map(({ grid, at: [x, y] }) => ({ grid, at: [x + anchor[0], y + anchor[1]] as const }));
  return [
    ...looks.flatMap((look) => characterFrames(poses, look, standsAt)),
    { name, grid: stack(width, height, fromCorner), anchor },
    ...props,
  ];
}
