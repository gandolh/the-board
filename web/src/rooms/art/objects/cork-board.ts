import type { Drawing } from "../types";

const GRID = `
..KK..........................KK..
.KffKK......................KKffK.
KmffffKK..................KKffffdK
KmmmffffKK..............KKffffdddK
KmnnmmffffKK..........KKffffddmmdK
KmCKnnmmffffKK......KKffffddmmTTdK
KmCCCCnnmmffffKK..KKffffddmmTKTTdK
KmCCCCnHnnmmffffKKffffddmmhmTTTTdK
KmmmCCnHKHnnmmffffffddmmKhhmTTdddK
KmnnmmnHHHHnnnmmffddmmmhhhhmddmmdK
KmiKnnnmHHHnCKnmmdmmTTmhhhdmmmTTdK
KmiiiinnmmHnCCCmmdTKTTmhddmmTKTTdK
KmiiiinCnnmnCCCmmdTTTTmdmmmmTTTTdK
KmmmiinCKCnnmmCmmdTTddmmmmmmTTdddK
KmnnmmnCCCCnnnmmmdddmmmmmmmmddmmdK
KmCKnnnmCCCnnnnmmdmmTTmmmmmmmmTTdK
KmCCCCnnmmCnnnnmmdTKTTmmmmmmTKTTdK
KmCCCCnnnnmnnnnmmdTTTTmmmmmmTTTTdK
KmmmCCnnnnnnnnnmmdTTddmmmmmmTTdddK
KmnnmmnnnnnnnnnmmdddmmmmmmmmddmmdK
KmCKnnnnnnnnrKnmmdmmRRmmmmmmmmjjdK
KmCCCCnnnnnnrrrmmdRKRRmmmmmmjKjjdK
KmCCCCnCnnnnrrrmmdRRRRmmmmmmjjjjdK
KmmmCCnCKCnnmmrmmdRRddmmmmmmjjdddK
KmnnmmnCCCCnnnmmmdddmmmmmmmmddmmdK
KmnnnnnmCCCnnnnmmdmmmmmmmmmmmmmmdK
KmnnnnnnmmCnnnnmmdmmmmmmmmmmmmmmdK
KmnnnnnnnnmnnnnmmdmmmmmmmmmmmmmmdK
KmnnnnnnnnnnnnnmmdmmmmmmmmmmmmmmdK
KmnnnnnnnnnnnnnmmdmmmmmmmmmmmmmmdK
KnmmnnnnnnnnnnnmmdmmmmmmmmmmmmddmK
KnnKmmnnnnnnnnnmmdmmmmmmmmmmddKmmK
KnnmKKmmnnnnnnnmmdmmmmmmmmddKKnmmK
KnnmmKKKmmnnnnnmmdmmmmmmddKKKnnmmK
KnnmmK..KKmmnnnmmdmmmmddKK..KnnmmK
.KnmK.....KKmmnmmdmmddKK.....KnmK.
..KK........KKmmmdddKK........KK..
..............KnmdmK..............
..............KnnmmK..............
..............KnnmmK..............
..............KnnmmK..............
..............KnnmmK..............
...............KnmK...............
................KK................
`
  .trim()
  .split("\n");

const BUSY = `
nnnnnmHHHnCKn
nnnnnnmmHnCCC
nnnnnCnnmnCCC
nnnnnCKCnnmmC
nnnnnCCCCnnnm
CKnnnmCCCnCKn
CCCCnnmmCnCCC
CCCCnnnnmnCCC
mmCCnnnnnnmmC
nnmmnnnnnnnnm
`
  .trim()
  .split("\n");

/** brief-board's object: a cork board of two leaves, with cards. The cards are blank. */
export const CORK_BOARD: Drawing = { grid: GRID, anchor: [19, 39], busy: { grid: BUSY, at: [2, 10] } };
