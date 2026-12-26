import type { Drawing } from "../types";

const GRID = `
............KKKK..................
..........KKnnnnKK................
........KKnnnnnnnnKK..............
......KKnnnnnnnnnnnnKK............
....KKnnnnnnnnnnnnnnnnKK..........
..KKnnnnnnnnnnnnnnnnnnnnKK........
.KnnnnnnnnnnnnnnnnnnnnnnnnKK......
KnffnnnnnnnnnnnnnnnnnnnnnnnnKK....
KnnnffnnnnnnnnnnnnnnnnnnnnnnnnKK..
KnffnnffnnnnnnnnnnnnnnnnnnnnnnnnK.
KnnCffnnffnnnnnnnnnnnnnnnnnnnnffmK
KnnnCCfdnnffnnnnnnnnnnnnnnnnffmmmK
KnnnnnndffnnffnnnnnnnnnnnnffmmmmmK
KnddKnndnCffnnffnnnnnnnnffmmmmmdmK
KnffddndnnCCfdnnffnnnnffmmmmmmddmK
KnnCffddnnnnndffnnffffmmmmmmddmdmK
KnnnCCfKKdKnndnCffnnmmmmmmddmmmdmK
KnnnnnnKCKKdndnnCCfdmmdmddmmmmmdmK
KnddKnnKCCCfddnnnnndmmddmmmmmmmdmK
KnffddnKCVCCfdddKnndmmdmmmmmmmmdmK
KnnCffddKCCnndffddndmmdmmmmmmmmdmK
KnnnCCfdddKnndnCffddmmdmmmmmmmmdmK
KnnnnKKnnfddndnnCCfdmmdmmmmmmmmdmK
KndKKnnVVCCfddnnnnndmmdmmmmmmmmdmK
KKKnnVVCCVVCCdddKnndmmdmmmmmmmmdmK
KnnVVCCVVCCnnmffddndmmdmmmmmmmmdmK
KffnnVVCCnnmmmnCffddmmdmmmmmmmmdmK
KnCffnnnnmmmmmnnCCfdmmdmmmmmmmmdmK
KnnCCffmmmmmmmnnnnndmmdmmmmmmmmdmK
KnnnnnnmmmmmmmddKnndmmdmmmmmmmmdmK
KKdKnnnmmmmmKKffddndmmdmmmmmmmmdmK
KnKKdnnmmmKKndnCffddmmdmmmmmmmmdmK
KnnnKKdmKKddndnnCCfdmmdmmmmmmmmdmK
KnddKnKKnCffddnnnnndmmdmmmmmmmmdmK
KnffddndnnCCfdddKnndmmdmmmmmmmmdmK
KnnCffddnnnnndffddndmmdmmmmmmmmdmK
KnnnCCfdddKnndnCffddmmdmmmmmmmmdmK
.KnnnnndffddndnnCCfdmmdmmmmmmmmdmK
.KmmKnndnCffddnnnnndmmdmmmmmmmddmK
..KKKKndnnCCfdddKnndmmdmmmmmddmmmK
......KKnnnnndffddndmmdmmmddmmmmK.
........KKKnndnCffddmmdmddmmmmddK.
..........KKndnnCCfdmmddmmmmKKKK..
............KKnnnnndmmmmmmKK......
..............KKKnndmmmmKK........
................KKndmmKK..........
.................KmmddK...........
..................KKKK............
`
  .trim()
  .split("\n");

/** shelfmark's object: a card-index cabinet with one drawer open. */
export const CARD_INDEX: Drawing = { grid: GRID, anchor: [18, 39] };
