import type { Drawing } from "../types";

const GRID = `
.................KK.................
................KijK................
..............KKiijjKK..............
.............KiiiijjjjK.............
...........KKCiiiijjjjVKK...........
..........KCCiiiiijjjjjVVK..........
........KKCCCiiiiCVjjjjVVVKK........
......KKCCCCiiiiiCVjjjjjVVVVKK......
.....KiCCCCCiiiiCCVVjjjjVVVVVjK.....
...KKiiCCCCiiiiCCCVVVjjjjVVVVjjKK...
..KiiiCCCCCiiiiCCCVVVjjjjVVVVVjjjK..
.KiiiiCCCCiiiiCCCCVVVVjjjjVVVVjjjjK.
KjiiiCCCCiiiiiCCCCVVVVjjjjjVVVVjjjkK
KjjjiCCCCiiiiCCCCCVVVVVjjjjVVVVjkkkK
KKjjCCCCiiiiiCCCCijVVVVjjjjjVVVVkkmK
KnjjCCCCiiiiCCCCiijjVVVVjjjjVVVVkkmK
KnKjKCCCjjiiCCCCiijjVVVVjjkkVVVKkmmK
KnnKKCCKjjjCCCCiiijjjVVVVkkkKVVKKmmK
KnnmmKK.KjjCCCCiiijjjVVVVkkK.KKKnmmK
KnnmmK..KjKKCCCjiijjkVVVKKkK...KnmmK
KnnmmK...K.KCCCjjjkkkVVVK.K....KnmmK
KnnmmK......KCKjjjkkkKVK.......KnmmK
KnnmmK.....KfKKjjKKkkKKKK......KnmmK
KnnmmK.....KfffKKLLKKhhHfKK....KnmmK
KnnmmK...KKfffffffHhhHHhhHfKK..KnmmK
KnnmmK..KfHHhHffffffHhhHHfrrfKKKnmmK
KnnmmK.KfHhHHHhHffffffHfrrrrrrfKnmmK
KnnmmK.KfffHhHHfrRffffffrrrrrrrmnmmK
KnnmmKKfffffffrRrrrRffffffrrrmmmnmmK
KnnmmfbmbffffffrrRrrrffffffmmmmmnmmK
KnnfbmbbbmbffffffrrfLLlLfffmmmmmnmmK
KnnffbbmbbbfLffffffLlLLLlLfmmmmmnmmK
KnnffffbbfLLlLLffffffLlLLmmmmmmmnmmK
KnnffffffLlLLLlLLffffffmmmmmmmmmnmmK
KnnnnffffffLlLLfHhHffffmmmmmmmmmnmmK
KnnnnnnfffffffHhHHHhHffmmmmmmmmmnmmK
KnnnnnnmnffffffHHhHHHmmmmmmdmmmmnmmK
KnnmmnnmnnnffffffHHmmmmmmmmdmmmdnmmK
KnnnnmmmnnnnmfffffmmmmmmmmmdmddmnmmK
.KKnnnnmmnnnmnnfffmmmmdmmmmddmmmKmK.
...KKnnmnmmnmnnnnfmmmmdmmdddmmmK.K..
.....KKmnnnmmnnnnnmmmmdddmmdmKK.....
.......KKnnnmmmnnnmmmddmmmmKK.......
.........KKnmnnmmnmddmdmmKK.........
...........KKnnnnmdmmmdKK...........
.............KKnnnmmmKK.............
...............KKnmKK...............
.................KK.................
`
  .trim()
  .split("\n");

/** comercial-website's object: a market stall with crates of fruit. */
export const MARKET_STALL: Drawing = { grid: GRID, anchor: [20, 39] };
