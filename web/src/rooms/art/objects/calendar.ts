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
....KCVVKKRRrrRRKRRRCCCCKK....
....KCVVVVKKRRrdRRRRRTCCCCKK..
....KVVVVVVVKKRRrrRRRKTRCCCCK.
....KCVVVVVVVVKKRRrrRRKRRRCCVK
....KCCCVVVVVVCCKKRRrRRRRRRVVK
....KCCCCVVVVVCCCVKKRRRRRRRVVK
....KVCCCVCCVVCCCVCCKKRRRRRVVK
....KCVVCVCCCVVVCVCCCVKKRRRVVK
....KCCCVVCCCVCCVVCCCVCCKKRVVK
....KCCCCVVVCVCCCVVVCVCCCVKVVK
...KKVCCCViiVVCCCVrrVVCCCVCVVK
.KKffCVVCViiiVVVCVrCrVVVCVCVVK
KffffffCVViiiVCCVVrrrVCCVVCVVK
KnnffffffVVViVCCCVVVrVCCCVVVVK
KnnnnffffffCVVCCCVCCVVCCCVCVVK
.KKnnnnffffffVVVCVCCCVVVCVCVVK
...KKnnnnffffffCVVCCCVCCVVCVVK
...KnKKnnnnffffffVVVCVCCCVVVVK
...KnnnKKnnnnffffffCVVCCCVCVVK
...KnnmmKKKnnnnffffffVVVCVCVVK
...KnnmmK..KKnnnnffffffCVVCVVK
...KnnmmK....KKnnnnffffffVVVVK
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
CVVCCCKC
CCVVKKHH
CCKKHHHH
KKHHHHHH
HHHHHHhh
ffHHhhhh
ffffhhhh
ffffffhh
`
  .trim()
  .split("\n");

/** almanac's object: a big calendar on an easel. Its days are blank. */
export const CALENDAR: Drawing = { grid: GRID, anchor: [18, 39], busy: { grid: BUSY, at: [19, 23] } };
