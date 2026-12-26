import type { Drawing } from "../types";

const GRID = `
......KK......................
.....KCCKK....................
....KRCCCCKK...KKK............
....KRRRCCCCKKKnnnK...........
....KRRRRTCCCCKnnnnK..........
....KRRRRKTRCCKnnmmK..........
....KRRRRRKRRRCnnmmK..........
....KKRRRRRRRRRTnmmCKK........
....KCKKRRRrRRRKTRCCCCKK......
....KCTTKKRRrrRRKRRRCCCCKK....
....KCTTTeKKRRrdRRRRRTCCCCKK..
....KeTTTeTTKKRRrrRRRKTRCCCCK.
....KCeeTeTTTeKKRRrrRRKRRRCCVK
....KCCCeeTTTeCCKKRRrRRRRRRVVK
....KCCCCeeeTeCCCeKKRRRRRRRVVK
....KeCCCeCCeeCCCeCCKKRRRRRVVK
....KCeeCeCCCeeeCeCCCeKKRRRVVK
....KCCCeeCCCeCCeeCCCeCCKKRVVK
....KCCCCeeeCeCCCeeeCeCCCeKVVK
...KKeCCCeiieeCCCerreeCCCeCVVK
.KKffCeeCeiiieeeCerCreeeCeCVVK
KffffffCeeiiieCCeerrreCCeeCVVK
KnnffffffeeeieCCCeeereCCCeeVVK
KnnnnffffffCeeCCCeCCeeCCCeCVVK
.KKnnnnffffffeeeCeCCCeeeCeCVVK
...KKnnnnffffffCeeCCCeCCeeCVVK
...KnKKnnnnffffffeeeCeCCCeeVVK
...KnnnKKnnnnffffffCeeCCCeCVVK
...KnnmmKKKnnnnffffffeeeCeCVVK
...KnnmmK..KKnnnnffffffCeeCVVK
...KnnmmK....KKnnnnffffffeeVVK
..KnnnmmK......KKnnnnffffffVK.
..KnnnmmK........KKnnnnffffmK.
..KnnnmmK..........KKnnnnmmmK.
..KnnnmmK............KKnnmmK..
..KnnnmK.............KnKKKKK..
...KKmK..............KnnnmmK..
.....K...............KnnnmmK..
......................KnnmmK..
......................KnnmmK..
......................KnnmmK..
......................KnnmmK..
......................KnnmmK..
......................KnnmmmK.
......................KnnnmmK.
......................KnnnmmK.
.......................KKnmK..
.........................KK...
`
  .trim()
  .split("\n");

const BUSY = `
CeeCCCKC
CCeeKKHH
CCKKHHHH
KKHHHHHH
HHHHHHhh
ffHHhhhh
ffffhhhh
ffffffhh
`
  .trim()
  .split("\n");

/** almanac's object: a big calendar on an easel. Its days are blank. `e` keeps its lines light at night. */
export const CALENDAR: Drawing = { grid: GRID, anchor: [18, 39], busy: { grid: BUSY, at: [19, 23] } };
