// sprites 1.2.0, built from the libraries repository (packages/sprites/).
// MIT licensed; see LICENSE beside this file. Do not edit a vendored copy: vendor a newer build over it.
const SIT = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44411311112KK.........
.........K005K1311122AK.........
.........KAABK1311AAAK..........
.........KBAAAAAAA99K...........
..........KBBBBBBB99KK..........
..........K66KKKKKKKKKK.........
..........K66666666666KK........
..........KK666666666677K.......
...........KKKKKKKK66677K.......
........xxxxxxxxxxK88887KK......
.......xxxxxxxxxxxKKKKKKKK......
........xxxxxxxxxxxxxxxxxx......
...........xxxxxxxxxxxx.........
`
    .trim()
    .split("\n");
const WITH_MUG = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44411311112KK.........
.........K005K1311AA99..........
.........KAAB1AAAAAABK..........
.........KBAAAAABBBKK...........
..........KBBBBB1122K...........
..........K66KKKKKKKKKK.........
..........K66666666666KK........
..........KK666666666677K.......
...........KKKKKKKK66677K.......
........xxxxxxxxxxK88887KK......
.......xxxxxxxxxxxKKKKKKKK......
........xxxxxxxxxxxxxxxxxx......
...........xxxxxxxxxxxx.........
`
    .trim()
    .split("\n");
const DRINK = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKKAAK........
..........K4411311112AAK........
.........K44411311112ABK........
.........K44441311AAABK.........
..........K5444400AABK..........
..........KK55550BBKK...........
...........K11111122K...........
..........K66KKKKKKKKKK.........
..........K66666666666KK........
..........KK666666666677K.......
...........KKKKKKKK66677K.......
........xxxxxxxxxxK88887KK......
.......xxxxxxxxxxxKKKKKKKK......
........xxxxxxxxxxxxxxxxxx......
...........xxxxxxxxxxxx.........
`
    .trim()
    .split("\n");
const READ = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112KK.........
.........K444113111124AK........
.........K005K1311112AAK........
.........KAAB13111112AK.........
.........KBAAA999111KK..........
..........KBBB99922K............
..........K66KKKKKKKKKK.........
..........K66666666666KK........
..........KK666666666677K.......
...........KKKKKKKK66677K.......
........xxxxxxxxxxK88887KK......
.......xxxxxxxxxxxKKKKKKKK......
........xxxxxxxxxxxxxxxxxx......
...........xxxxxxxxxxxx.........
`
    .trim()
    .split("\n");
const MUG = `
.KKKKK.
KKCCCTK
KKCCCTK
K.KCCTK
KKCCCTK
.KCCTTK
..KKKK.
`
    .trim()
    .split("\n");
const MUG_UP = `
...KKK..
.KKCCTK.
KTCCCCTK
KTCCCTKK
.KTCTK.K
..KT99K.
...K99K.
`
    .trim()
    .split("\n");
const PAPER = `
............KKK
..........KKCCK
........KKCttCK
......KKCttCCCK
....KKCCCCCttCK
..KKCttCKttCCCK
.KCttCCCKCCttC9
.KCCCttCKttCC99
.KCttCCCKCCCKK.
.KCCCttCKCKK...
9KCttCCCKK.....
99CCCCKK.......
.KCCKK.........
.KKK...........
`
    .trim()
    .split("\n");
const PAPER_TURNING = `
.....KKKK......
....KCCCCK..KKK
....KCttCCKKCCK
.....KCCttCKttK
.....KCttCCKCCK
..KKKKCCCttKttK
.KCttCKttCCKCCK
.KCCCtKCCttKC99
.KCttCKttCCKK9.
.KCCCttKCCKK...
9KCttCCCKK.....
99CCCCKK.......
.KCCKK.........
.KKK...........
`
    .trim()
    .split("\n");
const SEATED = [
    { name: "sit", grid: SIT, facing: "toward", head: [9, 7], low: true },
    { name: "mug1", grid: WITH_MUG, facing: "toward", head: [9, 7], holds: { grid: MUG, at: [20, 15] }, low: true },
    { name: "mug2", grid: DRINK, facing: "toward", head: [9, 7], holds: { grid: MUG_UP, at: [18, 12] }, low: true },
    { name: "page1", grid: READ, facing: "toward", head: [9, 7], holds: { grid: PAPER, at: [13, 13] }, low: true },
    {
        name: "page2",
        grid: READ,
        facing: "toward",
        head: [9, 7],
        holds: { grid: PAPER_TURNING, at: [13, 13] },
        low: true,
    },
];

const TOWARD_1 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44411311112K..........
.........K005K1311124K..........
........KAABKK131112AAK.........
........KABKDDDDDDDDABK.........
........K99K1131112K99K.........
.........KKKK222222KKK..........
...........K77666666K...........
..........K777K666666K..........
..........K77K.K66666K..........
.........K887K..K6666K..........
.........K888KxxK8888K..........
.........xKKKxxxK88888K.........
........xxxxxxxxKKKKKKKx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const TOWARD_2 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44411311112K..........
.........K005K131112KK..........
.........KAABK131112AK..........
.........KAABKDDDDDDBK..........
.........K99K13111129K..........
..........KKK1311122KK..........
............K6666667K...........
............K6666777K...........
............K6666777K...........
............K666K777K...........
............K666K888K...........
............K666KKKKK...........
.........xxxK8888Kxxxxx.........
........xxxxKKKKKKxxxxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const TOWARD_3 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44441311112K..........
.........K44444311112K..........
..........K544440112KK..........
..........KK50AAA99DDK..........
...........K11BBB99K2K..........
...........KK2222KK2K...........
...........K66667777K...........
..........K6666K77777K..........
..........K666K.K7777K..........
.........K886K..K7777K..........
.........K888KxxK8888K..........
.........xKKKxxxK88888K.........
........xxxxxxxxKKKKKKKx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const TOWARD_4 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44411311112K..........
.........K005K131112KK..........
.........KAABK131112AK..........
.........KAABKDDDDDDBK..........
.........K99K13111129K..........
..........KKK1311122KK..........
............K6666677K...........
............K6666677K...........
...........K66667777K...........
...........K666KK777K...........
...........K888KK777K...........
............KKKxK777K...........
.........xxxxxxxK8888Kx.........
........xxxxxxxxKKKKKKxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const AWAY_1 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K1111311144K..........
..........K11113111444K.........
.........K411113111K500K........
........KAA11113111KBAAK........
........KAADDDDDDDDKK99K........
........K99K1113112KKKK.........
.........KKKK222222KK...........
...........K77766666K...........
..........K7777K66666K..........
..........K777K.K6666K..........
..........K777K..K888K..........
..........K777KxxKKKK...........
.........K8888Kxxxxxxxx.........
........xKKKKKKxxxxxxxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const AWAY_2 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K1111311144K..........
..........K11113111444K.........
..........KK1113111K500K........
..........KA1113111KBAAK........
..........KBDDDDDDDDK99K........
..........K91113111K.KK.........
..........KK222222KK............
...........K7666666K............
...........K7776666K............
...........K7776666K............
...........K777K666K............
...........K888K666K............
...........KKKKK666K............
.........xxxxK8888Kxxxx.........
........xxxxxKKKKKKxxxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const AWAY_3 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K1111311144K..........
..........K1111311444K..........
..........KK1113110005K.........
..........KA111311KAABK.........
.........KAADDDDDDABK...........
.........K99K111311K............
..........KKK222222KK...........
...........K66667777K...........
..........K6666K77777K..........
..........K666K.K7777K..........
..........K666K..K888K..........
..........K666KxxKKKK...........
.........K8888Kxxxxxxxx.........
........xKKKKKKxxxxxxxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const AWAY_4 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K1111311144K..........
..........K11113111444K.........
..........KK1113111K500K........
..........KA1113111KBAAK........
..........KBDDDDDDDDK99K........
..........K91113111K.KK.........
..........KK222222KK............
...........K7766666K............
...........K7766666K............
...........K77776666K...........
...........K777KK666K...........
...........K777KK888K...........
...........K777KxKKK............
.........xK8888Kxxxxxxx.........
........xxKKKKKKxxxxxxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");

/** The pixel of a 32x32 frame that stands on the floor point. In a frame turned to the left it is 15,29. */
const STANDS_AT = [16, 29];
const STAND = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112K..........
.........K44411311112K..........
.........K005K131112KK..........
.........KAABK131112AK..........
.........KAABKDDDDDDBK..........
.........K99K13111129K..........
..........KKK1311122KK..........
............K6666667K...........
............K6666667K...........
............K6667667K...........
............K667K667K...........
............K667K667K...........
............K667K667K...........
.........xxK8888K888Kxx.........
........xxxKKKKKKKKKKxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const WORK_1 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
......................K99K......
.....................KAA9K......
........KKKKKKKKKK..KAAAK.......
.......K44113111144K000K........
......K4441131112444445K........
......K005K13111124455K.........
......KAABK1311112KKK...........
......KAABKDDDDDDK..............
......K99K1311112K..............
.......KKK131112KK..............
........K6666666K...............
.......K66667777K...............
.......K66667777K...............
.......K666KK777K...............
.......K666K.K777K..............
.......K666KxK777K..............
......xK8888KK8888Kx............
.....xxKKKKKKKKKKKKxx...........
......xxxxxxxxxxxxxx............
.........xxxxxxxx...............
`
    .trim()
    .split("\n");
const WORK_2 = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
........KKKKKKKKKKKK............
.......K441131111444KKKK........
......K4441131114440AAA99K......
......K005K131112455BBA999K.....
......KAABK1311112KKKKKKK.......
......KAABKDDDDDDK..............
......K99K1311112K..............
.......KKK131112KK..............
........K6666666K...............
.......K66667777K...............
.......K66667777K...............
.......K666KK777K...............
.......K666K.K777K..............
.......K666KxK777K..............
......xK8888KK8888Kx............
.....xxKKKKKKKKKKKKxx...........
......xxxxxxxxxxxxxx............
.........xxxxxxxx...............
`
    .trim()
    .split("\n");
const ASLEEP = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
..........KKKKKKKKKK............
.........K4413111112KK..........
........K44411311112666KK.......
........K005KDDDD66666666KKK....
........KAABK11266666666688K....
........K4999K6666777777888K....
........xK999K66777777KK888K....
.......xxxKKKKKKKKKKKKKKKKK.....
........xxxxxxxxxxxxxx..........
...........xxxxxxxx.............
`
    .trim()
    .split("\n");
/** What everybody does: standing, two walks of four steps, asleep, then sitting, the mug and the paper. */
const POSES = [
    { name: "stand", grid: STAND, facing: "toward", head: [9, 4], carries: [10, 20] },
    { name: "toward1", grid: TOWARD_1, facing: "toward", head: [10, 5], carries: [9, 21] },
    { name: "toward2", grid: TOWARD_2, facing: "toward", head: [9, 4], carries: [10, 20] },
    { name: "toward3", grid: TOWARD_3, facing: "toward", head: [10, 5], carries: [17, 20] },
    { name: "toward4", grid: TOWARD_4, facing: "toward", head: [9, 4], carries: [10, 20] },
    { name: "away1", grid: AWAY_1, facing: "away", head: [10, 5], carries: [21, 20] },
    { name: "away2", grid: AWAY_2, facing: "away", head: [9, 4], carries: [21, 19] },
    { name: "away3", grid: AWAY_3, facing: "away", head: [10, 5], carries: [20, 20] },
    { name: "away4", grid: AWAY_4, facing: "away", head: [9, 4], carries: [21, 19] },
    { name: "asleep", grid: ASLEEP, facing: "down", head: [8, 12], low: true },
    ...SEATED,
];
const HAMMERING = [
    { name: "work1", grid: WORK_1, facing: "toward", head: [6, 4], hand: { item: "raised", at: [18, 3] } },
    { name: "work2", grid: WORK_2, facing: "toward", head: [7, 4], hand: { item: "struck", at: [22, 9] } },
];

/**
 * A picture of `width` by `height` with the layers laid over each other, the later ones on top. A "." covers nothing,
 * and what falls outside is cut off.
 */
function stack(width, height, layers) {
    const rows = Array.from({ length: height }, () => Array.from({ length: width }, () => "."));
    for (const { grid, at } of layers) {
        grid.forEach((row, dy) => {
            [...row].forEach((key, dx) => {
                const target = rows[at[1] + dy];
                const x = at[0] + dx;
                if (key !== "." && target?.[x] !== undefined)
                    target[x] = key;
            });
        });
    }
    return rows.map((row) => row.join(""));
}
const PLAIN = { 0: "4", A: "4", B: "5", D: "3" };
function dress(name, grid, slots) {
    return grid.map((row) => row.replace(/[\dABD]/g, (slot) => {
        const key = slots[slot] ?? slots[PLAIN[slot] ?? ""];
        if (key === undefined)
            throw new Error(`${name}: no colour for slot ${slot}`);
        return key;
    }));
}
function turnedInHand({ grid, at: [x, y] }) {
    const width = grid[0]?.length ?? 0;
    return { grid: grid.map((row) => [...row].reverse().join("")), at: [2 - x - width, y] };
}
/**
 * One character's look on every pose of the shared body and on its own at work: body, skirt, head and hat, then the
 * thing in the hand. The frames are named `<look>/<pose>`. With `empty`, the hands hold nothing, which is how
 * `checkCharacter` wants them. Throws when the look has no colour for a slot or no drawing for a thing that a pose names.
 */
function characterFrames(shared, look, anchor, { empty = false } = {}) {
    return posesOf(shared, look).map((pose) => {
        const name = `${look.name}/${pose.name}`;
        const layers = [{ grid: pose.grid, at: [0, 0] }];
        const put = ({ grid, at }, from) => {
            layers.push({ grid, at: [from[0] + at[0], from[1] + at[1]] });
        };
        if (look.skirt && !pose.low)
            put(look.skirt, pose.head);
        layers.push({ grid: look.head[pose.facing] ?? look.head.toward, at: pose.head });
        put(look.hat[pose.facing] ?? look.hat.toward, pose.head);
        if (pose.hand && !empty) {
            const thing = look.hand?.[pose.hand.item];
            if (!thing)
                throw new Error(`${name}: nothing drawn for ${pose.hand.item}`);
            layers.push({ grid: thing, at: pose.hand.at });
        }
        if (pose.carries && look.carries && !empty) {
            put(pose.facing === "away" ? turnedInHand(look.carries) : look.carries, pose.carries);
        }
        if (pose.holds && !empty)
            layers.push(pose.holds);
        const dressed = layers.map((layer) => ({ ...layer, grid: dress(name, layer.grid, look.slots) }));
        return { name, grid: stack(pose.grid[0]?.length ?? 0, pose.grid.length, dressed), anchor };
    });
}
/** The shared poses, then the look's own at work: the order of `characterFrames`. */
function posesOf(shared, { work = [] }) {
    return [...shared, ...work];
}

const HEAD_TOWARD = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaaaaaaK.
.KdbaaKaaKaK.
.KbbaaKaaKaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
    .trim()
    .split("\n");
const HEAD_AWAY = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddddddddK.
.KdddddddddK.
.KddddddddaK.
.KddddddddaK.
..KddddddbK..
..KKddddbKK..
....KKKKK....
`
    .trim()
    .split("\n");
const HEAD_ASLEEP = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaaaaaaK.
.KdbaaaaaaaK.
.KbbaKKaKKaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
    .trim()
    .split("\n");
const HEAD_UP = `
...KKKKKKK...
..KdddddddK..
.KdddddddddK.
.KdddddddddK.
.KdddaaaaaaK.
.KddaaKaaKaK.
.KdbaaKaaKaK.
.KbbaaaaaaaK.
..KbaaaaaaaK.
..KbbaaaaaK..
...KKKKKKK...
`
    .trim()
    .split("\n");
const HEADS = { toward: HEAD_TOWARD, away: HEAD_AWAY, down: HEAD_ASLEEP, up: HEAD_UP };
function headOf(skin, shade, hair) {
    const tones = { a: skin, b: shade, d: hair };
    const inTones = (grid) => grid.map((row) => row.replace(/[abd]/g, (key) => tones[key] ?? key));
    return { toward: inTones(HEADS.toward), away: inTones(HEADS.away), down: inTones(HEADS.down), up: inTones(HEADS.up) };
}

const TRUNK = `
...........KKKKKKKKKK...........
..........K1111311112K..........
..........K1111311112K..........
..........KK111311112K..........
...........K111311122K..........
...........KDDDDDDDDDK..........
...........K111311122K..........
...........KK1131122KK..........
`
    .trim()
    .split("\n");
const NEAR_HANGS = {
    grid: [".K44.", "K444.", "K005K", "KAABK", "KAABK", "K99K.", ".KK.."],
    at: [9, 15],
};
const NEAR_HOLDS = {
    grid: [".K44.....", "K444.....", "K005K....", "KAABKKK..", "KBAAAAAK.", ".KBBBBBK.", "..KKKKK.."],
    at: [9, 15],
};
const FAR_HOLDS = {
    grid: ["..444K.", "..4445K", "..K005K", "KKKAABK", "KAAABK.", "KBBBK..", ".KKK..."],
    at: [17, 15],
};
const FAR_REACHES = {
    grid: ["444KKKK...", "4440AAAKK.", "455BBAAAAK", "2KKKKKBBBK", ".....KKKKK"],
    at: [19, 15],
};
const FAR_LIFTS = {
    grid: ["......KAAK", ".....KAABK", "....KAABK.", ".44K000K..", "2444445K..", "124455K...", ".2KKKK...."],
    at: [18, 12],
};
const NEAR_LIFTS = {
    grid: ["KAAK......", "KBAAK.....", ".KBAAK....", "..K000K44.", "..K5444444", "...K554444", "....KKKK4."],
    at: [4, 12],
};
const FAR_HANGS = {
    grid: ["444K.", "4445K", "K005K", "KKABK", "KKABK", "KK99K", "..KK."],
    at: [18, 15],
};
const NEAR_AT_EYE = {
    grid: [".....KAAK", "...KAABK.", ".440BBK..", "K445KK...", "K55K.....", ".KK......"],
    at: [9, 14],
};
const FAR_AT_EYE = {
    grid: ["..KAAK", "44KABK", "4400K.", "455K..", ".KK..."],
    at: [19, 14],
};
const FAR_BENT = { grid: ["444K.", "4445K", "4555K", "2KKK."], at: [19, 15] };
const LEGS_AT = 22;
function bodyWith(...arms) {
    const legs = STAND.slice(LEGS_AT);
    return stack(32, 32, [{ grid: TRUNK, at: [0, 14] }, { grid: legs, at: [0, LEGS_AT] }, ...arms]);
}
function moved(body, by) {
    return stack(32, 32, [{ grid: body, at: [by, 0] }]);
}
const HOLDS = bodyWith(NEAR_HOLDS, FAR_HOLDS);
const HOLDS_AND_REACHES = bodyWith(NEAR_HOLDS, FAR_REACHES);
const REACHES = bodyWith(NEAR_HANGS, FAR_REACHES);
const RUBS$1 = bodyWith(NEAR_HANGS, FAR_BENT);
const LOOKS_THROUGH = bodyWith(NEAR_AT_EYE, FAR_AT_EYE);
const LIFTS = bodyWith(NEAR_HANGS, FAR_LIFTS);
const STEPS_ASIDE = stack(32, 32, [{ grid: TOWARD_1, at: [-3, 0] }]);
const PENCIL_AT_WORK = `
.......KKK
......KRRK
.....KHhRK
....KHhKK.
...KHhK...
.K99hK....
.K9999K...
KK9999K...
K.KKKK....
`
    .trim()
    .split("\n");
const HAND_AT_CHIN = `
.........KKKK.
........K9999K
.K44....K999AK
K444.....KAABK
K4445....KAABK
K0005KKKKK000K
KAAAAAAA99K44K
KBAAAAAA999K5K
.KBBBBBB99KKK.
..KKKKKKKK....
`
    .trim()
    .split("\n");

const HAT_TOWARD$h = `
.....KKKKK.....
...KKHHHHHKK...
..KHHHhHHHHhK..
.KHHHHhHHHHhhK.
.KHHHHhHHHHhhK.
.KHHHhhHHHhhhhK
.KhhhhhhhhhhhhK
..KKKKKKKKKKKK.
`
    .trim()
    .split("\n");
const HAT_AWAY$h = `
.....KKKKK.....
...KKHHHHHKK...
..KHHHHhHHhhK..
.KHHHHHhHHhhhK.
.KHHHHHhHHhhhK.
.KHHHHHhhhhhhK.
.KhhhhhhhhhhhhK
..KKKKKKKKKKKK.
`
    .trim()
    .split("\n");
const HAMMER_RAISED = `
KKKKKKKKK
KTTTTTttK
KTTTTTttK
KKKKKnKKK
....KnK..
....KnK..
....KnK..
....KnK..
....KnK..
`
    .trim()
    .split("\n");
const HAMMER_STRUCK = `
KKKKKKKKK
KTTTTTttK
KTTTTTttK
KKKnKKKKK
..KnK....
..KnK....
..KnK....
`
    .trim()
    .split("\n");
const RULE = `
.KKKKK
.KHHHK
.KHHKK
.KHHHK
.KHKKK
.KHHHK
.KHHKK
.KHHHK
KKttKK
KHHHK.
KHHKK.
KHHHK.
KHKKK.
KHHHK.
KHHKK.
KHHHK.
KKttKK
.KHHHK
.KHHKK
.KHHHK
.KHKKK
.KHHHK
.KKKKK
`
    .trim()
    .split("\n");
const ON_THE_RULE = `
.KKK.
K999K
K9999
K999K
.KKK.
`
    .trim()
    .split("\n");
const PLAN = `
.KKKKKKKKKK....
KCCCCCCCCCKK...
KCCCCCCCCCKTK..
KCCiiiiiCCKKKK.
KCCiiiiiCCCCCK.
KCCiiiiiCCCCCK.
KCCCCCCCCCCCCK.
99CttttttttCC99
99CCCCCCCCCCC99
KCCtttttttCCCK.
KCCCCCCCCCCCCK.
KCCttttttttCCK.
KCCCCCCCCCCCCK.
.KKKKKKKKKKKK..
`
    .trim()
    .split("\n");
/** A hard hat, a work vest with grey bands and a hammer. */
const BUILDER = {
    name: "brief-builder",
    slots: { 1: "H", 2: "h", 3: "t", 4: "i", 5: "j", 6: "j", 7: "k", 8: "d", 9: "a" },
    head: headOf("a", "b", "d"),
    hat: {
        toward: { grid: HAT_TOWARD$h, at: [-1, -2] },
        away: { grid: HAT_AWAY$h, at: [-1, -2] },
        down: { grid: HAT_TOWARD$h, at: [0, -1] },
    },
    work: HAMMERING,
    scenePoses: [
        { name: "measure1", grid: REACHES, facing: "toward", head: [9, 4], hand: { item: "low", at: [23, 6] } },
        { name: "measure2", grid: LIFTS, facing: "toward", head: [10, 4], hand: { item: "high", at: [23, 6] } },
        { name: "nod1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "sheet", at: [7, 14] } },
        { name: "nod2", grid: HOLDS, facing: "toward", head: [10, 5], hand: { item: "sheet", at: [7, 14] } },
    ],
    hand: {
        low: stack(8, 23, [
            { grid: RULE, at: [2, 0] },
            { grid: ON_THE_RULE, at: [0, 9] },
        ]),
        high: stack(8, 23, [
            { grid: RULE, at: [2, 0] },
            { grid: ON_THE_RULE, at: [0, 4] },
        ]),
        sheet: PLAN,
        raised: HAMMER_RAISED,
        struck: HAMMER_STRUCK,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 380],
                ["work2", 180],
                ["work1", 320],
                ["work2", 180],
                ["stand", 800],
            ],
        },
        {
            name: "measure",
            steps: [
                ["measure1", 900],
                ["measure2", 800],
            ],
        },
        {
            name: "nod",
            steps: [
                ["nod1", 700],
                ["nod2", 250],
                ["nod1", 250],
                ["nod2", 250],
                ["nod1", 400],
            ],
        },
    ],
};

const HAND_ON_CHIN = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
...........KKKKKKKKKK...........
..........K4411311112KK.........
.........K444113111129KK........
.........K005K131112A99K........
.........KAABK1311AAABK.........
.........KAABKDDDBBBBK..........
.........K99K13111KKK...........
..........KKK1311122KK..........
............K6666667K...........
............K6666667K...........
............K6667667K...........
............K667K667K...........
............K667K667K...........
............K667K667K...........
.........xxK8888K888Kxx.........
........xxxKKKKKKKKKKxxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const BENDS_CLOSER = `
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
............KKKKKKKKK...........
..........KK4411311112K.........
.........K444411311112K.........
.........K4400K1311122K.........
........K445AAK131112K..........
........K44KAABKDDDDK...........
........KK1KK99K1122K...........
..........KK6699677KK...........
...........K66666677K...........
...........K66667777K...........
...........K666KK777K...........
...........K666K.K77K...........
...........K666K.K77K...........
.........xxK8888KK888Kx.........
........xxxKKKKKKKKKKKxx........
.........xxxxxxxxxxxxxx.........
............xxxxxxxx............
`
    .trim()
    .split("\n");
const LOOKING = [
    { name: "work1", grid: HAND_ON_CHIN, facing: "toward", head: [9, 4] },
    { name: "work2", grid: BENDS_CLOSER, facing: "toward", head: [12, 5] },
];

const HAT_TOWARD$g = `
.........KKKKK....
.......KKiijiiKK..
......KiiiijiiiiK.
.....KiiiiijiiiiiK
.....KiiiijjiiijjK
.KKKKKjjjjjjjjjjjK
KiiiiijjjjKKKKKjjK
KKjjjjjjKKnnnnnKKK
..KKKKKKKnnn......
`
    .trim()
    .split("\n");
const HAT_AWAY$g = `
.....KKKKK.....
...KKiijiiKK...
..KiiiijiiiiK..
.KiiiiijiiiiiK.
.KiiiijjiiiijK.
.KjjjjjjjjjjjK.
.KiiiiiiijjjK..
.KKjjjjjjjjKK..
...KKKKKKKK....
`
    .trim()
    .split("\n");
const THING$e = `
..KKKK.....
KKKTTKKKKK.
KTTTTTTTHK.
KKKKKKKKKKK
KttKPPKttt9
KtKPCQQKt99
KtKPQQQKt99
KttKQQKtttK
KKKKKKKKKKK
`
    .trim()
    .split("\n");
const CAMERA_UP = `
...KKKK......
KKKKTTKKKK...
KTTTTTTTHKKK.
KtttttttKTPPK
KttttttKTPCPK
KttttttKTPQQK
K99tttttKTQQK
.99KKK99KKKK.
...KKK99K....
`
    .trim()
    .split("\n");
const FLASH = `
.....h......
.....Y......
..h.hYh.h...
...YYYYY....
..hYYYYYh...
hYYYYYYYYYh.
..hYYYYYh...
...YYYYY....
..h.hYh.h...
.....Y......
.....h......
`
    .trim()
    .split("\n");
const TRIPOD = `
....KKKKK....
....KTTtK....
...KTKtKTK...
...KTKtKTK...
...KTKtKTK...
..KTKKtKKTK..
..KTK.K.KTK..
..KTK...KTK..
.KTK.....KTK.
.KTK.....KTK.
.KTK.....KTK.
KTK.......KTK
KKK.......KKK
`
    .trim()
    .split("\n");
const CAMERA = `
...KKKK......
KKKKTTKKKK...
KTTTTTTTHKKK.
KtttttttKTPPK
KttttttKTPCPK
KttttttKTPQQK
KtttttttKTQQK
KttttttttKKK.
KKKKKKKKKK...
`
    .trim()
    .split("\n");
const HAND_ON_LENS = `
.............KK..
............K99K.
44..........K99K.
4444KKKKKKKKK999K
44400AAAAAAA9999K
44550BBBBBA9999K.
.KKKKKKKKKKKKKK..
`
    .trim()
    .split("\n");
const LONGER_LENS = `
KKKK..
TtTKK.
TtTPPK
TtTCPK
TtTPQK
TtTPQK
KKKKK.
`
    .trim()
    .split("\n");
const HAND_UNDER_LENS = `
................
...........KKKK.
44........K9999K
4444KKKKKK99999K
44400AAAAAA999K.
44550BBBBBAKKK..
.KKKKKKKKKKK....
`
    .trim()
    .split("\n");
const ON_A_TRIPOD = stack(13, 22, [
    { grid: TRIPOD, at: [0, 9] },
    { grid: CAMERA, at: [0, 0] },
]);
const BENT = moved(BENDS_CLOSER, -4);
const BESIDE = moved(bodyWith(NEAR_HANGS, FAR_REACHES), -4);
const BESIDE_IT = moved(bodyWith(NEAR_HANGS), -4);
/** A cap worn backwards and a camera. */
const CAPTURER = {
    name: "screen-capturer",
    slots: { 1: "r", 2: "R", 3: "r", 4: "r", 5: "R", 6: "t", 7: "K", 8: "C", 9: "a", A: "a", B: "b", D: "R" },
    head: headOf("a", "b", "n"),
    hat: {
        toward: { grid: HAT_TOWARD$g, at: [-5, -2] },
        away: { grid: HAT_AWAY$g, at: [-1, -2] },
    },
    carries: { grid: THING$e, at: [-9, -5] },
    work: [
        { name: "work1", grid: LOOKS_THROUGH, facing: "toward", head: [9, 4], hand: { item: "camera", at: [15, 7] } },
        {
            name: "work2",
            grid: LOOKS_THROUGH,
            facing: "toward",
            head: [9, 4],
            hand: { item: "camera", at: [15, 7] },
            holds: { grid: FLASH, at: [20, 0] },
        },
    ],
    scenePoses: [
        { name: "focus1", grid: BENT, facing: "toward", head: [8, 5], hand: { item: "tripod", at: [19, 7] } },
        { name: "focus2", grid: BESIDE, facing: "up", head: [5, 4], hand: { item: "tripod", at: [19, 7] } },
        { name: "lens1", grid: BESIDE_IT, facing: "toward", head: [5, 5], hand: { item: "turned", at: [15, 7] } },
        { name: "lens2", grid: BESIDE_IT, facing: "toward", head: [5, 5], hand: { item: "turnedOn", at: [15, 7] } },
    ],
    hand: {
        tripod: ON_A_TRIPOD,
        turned: stack(17, 22, [
            { grid: ON_A_TRIPOD, at: [3, 0] },
            { grid: HAND_ON_LENS, at: [0, 6] },
        ]),
        turnedOn: stack(17, 22, [
            { grid: ON_A_TRIPOD, at: [3, 0] },
            { grid: LONGER_LENS, at: [11, 1] },
            { grid: HAND_UNDER_LENS, at: [0, 6] },
        ]),
        camera: CAMERA_UP,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 1000],
                ["work2", 130],
                ["work1", 500],
                ["stand", 2900],
            ],
        },
        {
            name: "focus",
            steps: [
                ["focus1", 900],
                ["focus2", 600],
            ],
        },
        {
            name: "lens",
            steps: [
                ["lens1", 350],
                ["lens2", 350],
                ["lens1", 350],
                ["lens2", 350],
            ],
        },
    ],
};

const HAT_TOWARD$f = `
.............
...KKKKKKK...
.KKddKddddKK.
KdddddKdddddK
KddddKKKddddK
KdddK...KKddK
.KKK......KK.
.............
......d....d.
......dddddd.
.......d..d..
`
    .trim()
    .split("\n");
const HAT_AWAY$f = `
.............
...KKKKKKK...
.KKdddKdddKK.
KdddddKdddddK
KdddddKdddddK
KdddddKdddddK
.KKKKKKKKKKK.
`
    .trim()
    .split("\n");
const THING$d = `
.KKKK.....
KjkkkK....
KjkkkK....
KjkkkKK...
KjkkkKhK..
KjkkkKhK..
KjkkkKhK..
KjkkkKK...
KHHHhK....
KjkkkK....
KjkkkKK...
KjkkkKb99.
KjkkkKb99.
KkkkkKK...
.KTTK.....
.KTKtK....
..KTK.....
..KKK.....
...K......
`
    .trim()
    .split("\n");
const PEN = `
.KKKK..
KjkkkK.
KjkkkK.
KjkkkK.
KHHHhK.
KjkkkK.
KjkkkK.
99kkkK.
999kkK.
99kkkK.
.KTTTK.
.KTKTK.
.KTKTK.
..KTK..
..KTK..
...K...
`
    .trim()
    .split("\n");
const INK = `
..KKKKKK..
..KTTTTK..
...KKKK...
.KKTTTTKK.
KTTTTTTTTK
KjjjjjjjTK
KjjjjjjjjK
KjjCCjjjjK
KjjCCjjjjK
KkjjjjjjkK
.KKKKKKKK.
`
    .trim()
    .split("\n");
const SHEET$2 = `
KKKKKKKKKKK
KCCCCCCCCCK
KCttttttCCK
KCCCCCCCCCK
KCCjjjjCCCK
KCCCjjjjCCK
KCCCCCCCCCK
KCCCCCCCC99
KCttttCCC99
KCCCCCCCCCK
KKKKKKKKKKK
`
    .trim()
    .split("\n");
const BLOTTER = `
.......KKKK..
KKKKKKK9999K.
AAAAAA99999KK
BBBBBB99999rK
KKKKKKKrrrrRK
.....KRRRRRRK
.....KKKKKKKK
`
    .trim()
    .split("\n");
const BREATH = `
CCCC..
......
..CCCC
......
CCC...
`
    .trim()
    .split("\n");
const DIPS = bodyWith(NEAR_HOLDS, FAR_LIFTS);
const DRIES = bodyWith(NEAR_HOLDS, FAR_HANGS);
const APPLIER = {
    name: "impeccable-manual-edit-applier",
    slots: { 1: "m", 2: "d", 3: "H", 4: "C", 5: "T", 6: "t", 7: "K", 8: "d", 9: "b", 0: "j", D: "d" },
    head: headOf("b", "n", "d"),
    hat: {
        toward: { grid: HAT_TOWARD$f, at: [0, -2] },
        away: { grid: HAT_AWAY$f, at: [0, -2] },
    },
    carries: { grid: THING$d, at: [-7, -11] },
    work: [
        { name: "work1", grid: REACHES, facing: "toward", head: [9, 4], hand: { item: "pen", at: [24, 5] } },
        { name: "work2", grid: REACHES, facing: "toward", head: [9, 5], hand: { item: "mark", at: [24, 8] } },
    ],
    scenePoses: [
        { name: "dip1", grid: DIPS, facing: "toward", head: [9, 5], hand: { item: "dipped", at: [17, 0] } },
        { name: "dip2", grid: DIPS, facing: "toward", head: [9, 4], hand: { item: "lifted", at: [17, 0] } },
        { name: "dry1", grid: DRIES, facing: "toward", head: [9, 5], hand: { item: "blotted", at: [16, 10] } },
        { name: "dry2", grid: DRIES, facing: "toward", head: [10, 5], hand: { item: "blown", at: [16, 10] } },
    ],
    hand: {
        dipped: stack(15, 30, [
            { grid: PEN, at: [4, 4] },
            { grid: INK, at: [2, 18] },
        ]),
        lifted: stack(15, 30, [
            { grid: PEN, at: [4, 0] },
            { grid: INK, at: [2, 18] },
        ]),
        blotted: stack(16, 17, [
            { grid: SHEET$2, at: [4, 5] },
            { grid: BLOTTER, at: [0, 6] },
        ]),
        blown: stack(16, 17, [
            { grid: SHEET$2, at: [4, 6] },
            { grid: BREATH, at: [6, 1] },
        ]),
        pen: PEN,
        mark: stack(8, 18, [
            { grid: PEN, at: [0, 0] },
            { grid: ["jjjj", ".jj."], at: [1, 16] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 1000],
                ["work2", 500],
                ["stand", 1100],
            ],
        },
        {
            name: "dip",
            steps: [
                ["dip1", 600],
                ["dip2", 700],
            ],
        },
        {
            name: "dry",
            steps: [
                ["dry1", 700],
                ["dry2", 900],
            ],
        },
    ],
};

const HAT_TOWARD$e = `
....KKKKK........
..KKaCCaaKK......
.KaaCaaaaaaK.....
KllllllllllllK...
KlllllllllllllKK.
KKKLLLLLLLLLLLLLK
KTTKKLLLLLLLLLLLK
KTtTKKKKKKKKKKKK.
KTTtK............
KtTTK............
.KtK.............
..K..............
`
    .trim()
    .split("\n");
const HAT_AWAY$e = `
....KKKKK........
..KKaCCaaKK......
.KaaCaaaaaaK.....
KllllllllllllK...
KlllllllllllLLKK.
KTTTtTTTtTKKLLLLK
KTtTTTtTTTTKKLLLK
KTTTtTTTtTKKKKKK.
KtTTTTtTTTK......
.KTtTTTTtK.......
..KKtTTtKK.......
....KKKK.........
`
    .trim()
    .split("\n");
const THING$c = `
...KKKK...
.KKKTtKKK.
KnnKttKnnK
KnCCCCCCnK
KnCtttCCnK
KnCCCCCCnK
KnCttttC99
KnCCCCCC99
KnCtttCCnK
KnCCCCCCnK
KnnnnnnnnK
KKKKKKKKKK
`
    .trim()
    .split("\n");
const CLIPBOARD = `
...KKKK...
KKKKTtKKKK
KnnKttKnnK
KnCCCCCCnK
KnCtttCCnK
KnCCCCCCnK
KnCttttCnK
99CCCCCCnK
99CtttCCnK
KnCCCCCCnK
KnnnnnnnnK
KKKKKKKKKK
`
    .trim()
    .split("\n");
const PENCIL_POINTS = `
..........KK
........KKhK
......KKHhK.
.KKKKKHhKK..
K99999KK....
999999K.....
K9999K......
.KKKK.......
`
    .trim()
    .split("\n");
const PENCIL_TAPS = `
.........KKK
........KRRK
.......KHhK.
......KHhK..
.....KHhK...
..KKKHhK....
.K9999K.....
K99999K.....
K99999K.....
.KKKKK......
`
    .trim()
    .split("\n");
const PENCIL_LIFTED = `
..KKK.......
..KRRK......
...KHhK.....
...KhHK.....
....KHhK....
..KK99hK....
.K9999K.....
K99999K.....
K99999K.....
.KKKKK......
`
    .trim()
    .split("\n");
const BOARD_BEYOND = CLIPBOARD.map((row) => [...row].reverse().join(""));
const ONE_ARM$2 = bodyWith(NEAR_HOLDS);
const AUDITOR = {
    name: "brief-auditor",
    slots: { 1: "l", 2: "l", 3: "H", 4: "C", 5: "T", 6: "d", 7: "K", 8: "K", 9: "a", D: "d" },
    head: headOf("a", "b", "T"),
    hat: {
        toward: { grid: HAT_TOWARD$e, at: [0, -2] },
        away: { grid: HAT_AWAY$e, at: [0, -2] },
    },
    carries: { grid: THING$c, at: [-8, -6] },
    work: [
        { name: "work1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "above", at: [7, 14] } },
        { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "below", at: [7, 14] } },
        { name: "work3", grid: STEPS_ASIDE, facing: "toward", head: [7, 5], carries: [8, 20] },
    ],
    scenePoses: [
        { name: "compare1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "board", at: [7, 14] } },
        {
            name: "compare2",
            grid: HOLDS_AND_REACHES,
            facing: "toward",
            head: [12, 4],
            hand: { item: "board", at: [7, 14] },
            holds: { grid: PENCIL_POINTS, at: [20, 12] },
        },
        { name: "drum1", grid: ONE_ARM$2, facing: "up", head: [9, 4], hand: { item: "tapped", at: [13, 11] } },
        { name: "drum2", grid: ONE_ARM$2, facing: "up", head: [9, 4], hand: { item: "raised", at: [13, 11] } },
    ],
    hand: {
        board: CLIPBOARD,
        tapped: stack(17, 16, [
            { grid: BOARD_BEYOND, at: [5, 0] },
            { grid: PENCIL_TAPS, at: [0, 1] },
        ]),
        raised: stack(17, 16, [
            { grid: BOARD_BEYOND, at: [5, 0] },
            { grid: PENCIL_LIFTED, at: [0, 1] },
        ]),
        above: stack(17, 12, [
            { grid: CLIPBOARD, at: [0, 0] },
            { grid: PENCIL_AT_WORK, at: [7, -1] },
        ]),
        below: stack(17, 12, [
            { grid: CLIPBOARD, at: [0, 0] },
            { grid: PENCIL_AT_WORK, at: [6, 3] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 300],
                ["work2", 240],
                ["work1", 300],
                ["stand", 1000],
                ["work3", 520],
            ],
        },
        {
            name: "compare",
            steps: [
                ["compare1", 700],
                ["compare2", 800],
            ],
        },
        {
            name: "drum",
            steps: [
                ["drum1", 180],
                ["drum2", 180],
                ["drum1", 180],
                ["drum2", 180],
                ["drum1", 180],
                ["drum2", 600],
            ],
        },
    ],
};

const HAT_TOWARD$d = `
.....KKKKK.....
...KKTTTTTKK...
..KTTKKKKKTTK..
..KTKkkKKKKTK..
.KTKkKKKKKKKTK.
.KTKKKKKKKKKTK.
KKKKKK......KKK
KiiijK.........
KijjjK.........
KijjjK.........
KKjjKK.........
..KTTK.........
...KKTTTKK.....
.....KKKtK.....
`
    .trim()
    .split("\n");
const HAT_AWAY$d = `
.....KKKKK.....
...KKTTTTTKK...
..KTTKKKKKTTK..
..KTKKKKKKKTK..
.KTKKKKKKKKKTK.
.KTKKKKKKKKKTK.
...KKKKKKKKKKK.
........KiiijK.
........KijjjK.
........KijjjK.
........KKjjKK.
.........KKKK..
`
    .trim()
    .split("\n");
const THING$b = `
KK.........
KCK........
.KCK.......
..KCK......
...KCK.....
....KCK....
.....KCK...
......KCKK.
.......KHh9
.......KhH9
........KK.
`
    .trim()
    .split("\n");
const BATON_UP = `
............KK
............KC
...........KCK
...........KCK
..........KCK.
.........KCK..
........KKCK..
.......KHhK...
.......KhHK...
`
    .trim()
    .split("\n");
const BATON_DOWN = `
..........
..........
.........K
.......KKC
.....KKCCK
..KKKCCKK.
..KHhKK...
..KhHK....
`
    .trim()
    .split("\n");
const HAND_AT_EAR = `
...KKKK..
..K9999K.
..K999KK.
..K999K..
.KAABK...
.KAABK...
.K000K...
K4445K44.
K444444K.
.K4555K..
..KKKK...
`
    .trim()
    .split("\n");
const VOICE = `
..C
CC.
...
CCC
...
CC.
..C
`
    .trim()
    .split("\n");
const POCKET_WATCH = `
...tt....
..t..t...
..KttK...
..KTTTK..
.KTCCCTK.
KTCCKCCTK
KTCCKCCTK
KTCCCKCTK
.KTCCCTK.
..KTTTK..
...KKK...
`
    .trim()
    .split("\n");
const WATCH_HAND = `
9KKK
9999
.999
`
    .trim()
    .split("\n");
const CHAIN = `
.....tt
......t
......t
.....tt
t...tt.
ttttt..
`
    .trim()
    .split("\n");
const TALKS = bodyWith(FAR_REACHES);
const TALKS_ON = bodyWith(FAR_LIFTS);
const CONTROLLER = {
    name: "controller",
    slots: { 1: "C", 2: "T", 3: "j", 4: "C", 5: "T", 6: "k", 7: "K", 8: "d", 9: "b", A: "b", B: "n", D: "d" },
    head: headOf("b", "n", "K"),
    hat: {
        toward: { grid: HAT_TOWARD$d, at: [-1, -2] },
        away: { grid: HAT_AWAY$d, at: [-1, -2] },
    },
    carries: { grid: THING$b, at: [-9, -9] },
    work: HAMMERING,
    scenePoses: [
        {
            name: "talk1",
            grid: TALKS,
            facing: "toward",
            head: [9, 4],
            hand: { item: "speaking", at: [0, 0] },
            holds: { grid: HAND_AT_EAR, at: [5, 9] },
        },
        { name: "talk2", grid: TALKS_ON, facing: "toward", head: [9, 4], holds: { grid: HAND_AT_EAR, at: [5, 9] } },
        { name: "watch1", grid: LIFTS, facing: "toward", head: [10, 5], hand: { item: "watch", at: [18, 3] } },
        { name: "watch2", grid: LIFTS, facing: "up", head: [8, 4], hand: { item: "watch", at: [18, 3] } },
    ],
    hand: {
        speaking: stack(32, 32, [
            { grid: ["RR"], at: [17, 13] },
            { grid: VOICE, at: [23, 8] },
        ]),
        watch: stack(14, 20, [
            { grid: CHAIN, at: [3, 12] },
            { grid: POCKET_WATCH, at: [4, 0] },
            { grid: WATCH_HAND, at: [6, 9] },
        ]),
        raised: BATON_UP,
        struck: BATON_DOWN,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 420],
                ["work2", 420],
                ["work1", 420],
                ["work2", 420],
                ["work1", 420],
                ["stand", 900],
            ],
        },
        {
            name: "talk",
            steps: [
                ["talk1", 420],
                ["talk2", 380],
                ["talk1", 420],
                ["talk2", 380],
            ],
        },
        {
            name: "watch",
            steps: [
                ["watch1", 1100],
                ["watch2", 600],
            ],
        },
    ],
};

const HAT_TOWARD$c = `
.............
.............
.............
.............
.KtK.KKK.KKK.
KttKKCCCKCCCK
KtTKKCKCKCKCK
KttK.KCCKKCCK
.KtK..KK..KK.
..K..........
.............
...KmmmmmmK..
`
    .trim()
    .split("\n");
const HAT_AWAY$c = `
.............
.............
.............
.............
.KKaaaaaaaKK.
.KtttttttttK.
.KttTTttttttK
.KtttttttttK.
..KttttttKK..
.............
.............
...KmmmmmmK..
`
    .trim()
    .split("\n");
const HAT_ASLEEP = `
.............
.............
.............
.............
.KtK.KKK.KKK.
KttKKCCCKCCCK
KtTKKCCCKCCCK
KttK.KKKKKKKK
.KtK..KK..KK.
..K..........
.............
...KmmmmmmK..
`
    .trim()
    .split("\n");
const HAT_UP = `
.............
.............
.............
.............
.KtK.KKK.KKK.
KttKKCKCKCKCK
KtTKKCCCKCCCK
KttK.KCCKKCCK
.KtK..KK..KK.
..K..........
.............
...KmmmmmmK..
`
    .trim()
    .split("\n");
const THING$a = `
..KKKKK.....
.KTTTTTK....
KTPPPPPTK...
KTPCCPPTK...
KTPCPPQTK...
KTPPPPQTK...
KTPPPQQTK...
.KTTTTTKK...
..KKKKKmmK..
.......Kmm9.
........K999
`
    .trim()
    .split("\n");
const GLASS = `
.....KKKKK..
....KTTTTTK.
...KTPPPPPTK
...KTPPPCCTK
...KTPPPPCTK
...KTQPPPPTK
...KTQQPPPTK
....KTTTTTK.
...KmmKKKK..
44KmmK......
4999K.......
5999K.......
KKK.........
`
    .trim()
    .split("\n");
const EYE_IN_GLASS = `
.....KKKKK..
....KTTTTTK.
...KTaaaaaTK
...KTaCCCaTK
...KTCCKKCTK
...KTCCKKCTK
...KTaCCCaTK
....KTTTTTK.
...KmmKKKK..
44KmmK......
4999K.......
5999K.......
KKK.........
`
    .trim()
    .split("\n");
const PHOTO = `
KKKKKKKK
KCCCCCCK
KCkkkkCK
KCkkTkCK
KCiiTkCK
KCiiiiCK
KCCCCCCK
KCCCCCCK
KKKKKKKK
`
    .trim()
    .split("\n");
const OTHER_PHOTO = `
KKKKKKKK
KCCCCCCK
KCkkkkCK
KCkTkkCK
KCkTiiCK
KCiiiiCK
KCCCCCCK
KCCCCCCK
KKKKKKKK
`
    .trim()
    .split("\n");
const NOTEBOOK = `
.KtKtKtK.
KRRRRRRRK
KCCCCCCCK
KCttttCCK
KCCCCCCCK
KCttCCCCK
99CCCCCCK
99CCCCCCK
KCCCCCCCK
.KKKKKKK.
`
    .trim()
    .split("\n");
const WRITTEN = `
tttt
`
    .trim()
    .split("\n");
const photosAt = (lift) => stack(20, 13, [
    { grid: PHOTO, at: [1, 3 - lift] },
    { grid: OTHER_PHOTO, at: [9, 1 + lift] },
    { grid: ["99", "99"], at: [0, 9 - lift] },
    { grid: ["99", "99"], at: [16, 7 + lift] },
]);
const CRITIC = {
    name: "design-critic",
    slots: { 1: "d", 2: "d", 3: "d", 4: "d", 5: "d", 6: "t", 7: "K", 8: "K", 9: "a", D: "K", B: "d" },
    head: headOf("a", "b", "a"),
    hat: {
        toward: { grid: HAT_TOWARD$c, at: [0, 0] },
        away: { grid: HAT_AWAY$c, at: [0, 0] },
        down: { grid: HAT_ASLEEP, at: [0, 0] },
        up: { grid: HAT_UP, at: [0, 0] },
    },
    carries: { grid: THING$a, at: [-9, -9] },
    work: [
        { name: "work1", grid: BENDS_CLOSER, facing: "toward", head: [11, 5], hand: { item: "eye", at: [16, 6] } },
        { name: "work2", grid: BENDS_CLOSER, facing: "toward", head: [11, 5], hand: { item: "glass", at: [20, 7] } },
    ],
    scenePoses: [
        { name: "photos1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "photos", at: [6, 13] } },
        { name: "photos2", grid: HOLDS, facing: "toward", head: [10, 5], hand: { item: "photosOn", at: [6, 13] } },
        { name: "note1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "noted", at: [9, 12] } },
        { name: "note2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "notedOn", at: [9, 12] } },
    ],
    hand: {
        photos: photosAt(0),
        photosOn: photosAt(2),
        noted: stack(15, 14, [
            { grid: NOTEBOOK, at: [0, 3] },
            { grid: PENCIL_AT_WORK, at: [4, 1] },
        ]),
        notedOn: stack(15, 14, [
            { grid: NOTEBOOK, at: [0, 3] },
            { grid: WRITTEN, at: [2, 8] },
            { grid: PENCIL_AT_WORK, at: [6, 2] },
        ]),
        eye: EYE_IN_GLASS,
        glass: GLASS,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 900],
                ["work2", 800],
                ["stand", 1000],
            ],
        },
        {
            name: "photos",
            steps: [
                ["photos1", 900],
                ["photos2", 800],
            ],
        },
        {
            name: "note",
            steps: [
                ["note1", 240],
                ["note2", 240],
                ["note1", 240],
                ["note2", 240],
                ["note1", 500],
            ],
        },
    ],
};

const HAT_TOWARD$b = `
........KKK......
......KKKRKK.....
...KKKrrrRRRKKK..
.KKRrrrrRRRRRRRK.
KRRrrrRRRRRRRRRRK
KRRRRRRRRRRRRRRRK
.KKRRRRRRRRRRRKK.
...KKKKKKKKKKK...
.................
.................
.................
.................
.................
......KKKKKKK....
.....KHHhHHhHHK..
.....KhHHhHHhHK..
......KKKKHHKK...
.........KhHK....
.........KHHK....
.........KhHK....
..........KK.....
`
    .trim()
    .split("\n");
const HAT_AWAY$b = `
......KKK........
.....KKRKKK......
..KKKrrrRRRKKK...
.KRrrrrRRRRRRRKK.
KRRrrRRRRRRRRRRRK
KRRRRRRRRRRRRRRRK
.KKRRRRRRRRRRRKK.
...KKKKKKKKKKK...
.................
.................
.................
.................
.................
.....KKKKKKKK....
....KHHhHHhHHK...
....KhHHhHHhHK...
.....KKKKKKKK....
`
    .trim()
    .split("\n");
const THING$9 = `
.KKKKK....
KCCCCCK...
KCKKKTK...
KCKCKTK...
KKTTTKK...
KCKKKTTK..
KCCCCTTK..
.KCCCCTK..
.KCCCCTK..
.KCCCCTTK.
.KHHHHhhK.
..KCCCCTK.
..KCCCCT99
..KCCCCT99
...KCCCTTK
...KCCCCTK
...KCCCCTK
...KCCCCTK
....KKKKK.
`
    .trim()
    .split("\n");
const PLAN_HALF_OPEN = `
.KKK...KKK.
KCCTKKKCCTK
KCCTiiiCCTK
KCCTiCCCCTK
KCCTiCCCCTK
99CTiCCCC99
99CTiiiCC99
KCCTiCiCCTK
KCCTiCiCCTK
KCCTiiiCCTK
KCCTKKKCCTK
.KKK...KKK.
`
    .trim()
    .split("\n");
const PLAN_OPEN = `
.KKK.........KKK.
KCCTKKKKKKKKKCCTK
KCCTiiiiiiiiiCCTK
KCCTiCCCCCiiiCCTK
KCCTiCCCCCiiiCCTK
KCCTiCCCCCCCiCC99
KCCTiiiiCCCCiCC99
KCCTiCCiCCCCiCCTK
KCCTiCCiiiiiiCCTK
KCCTiiiiiiiiiCCTK
KCCTKKKKKKKKKCCTK
.KKK.........KKK.
`
    .trim()
    .split("\n");
const FINGER$1 = `
.KKK
9999
99KK
KK..
`
    .trim()
    .split("\n");
const PLUM_CARD = `
KKKKKKK
KrrrrrK
KrrrrrK
KrrrrrK
KrrrrrK
KrrrrrK
KrrrrrK
KCCCCCK
KCttCCK
KCCCCCK
KKKKKKK
`
    .trim()
    .split("\n");
const LEAF_CARD = `
KKKKKKK
KLLLLLK
KLLLLLK
KLLLLLK
KLLLLLK
KLLLLLK
KLLLLLK
KCCCCCK
KCttCCK
KCCCCCK
KKKKKKK
`
    .trim()
    .split("\n");
const HOLDING_LEFT = `
999
999
`
    .trim()
    .split("\n");
const HOLDING_RIGHT = `
999
999
`
    .trim()
    .split("\n");
const beside = (gap, lift) => stack(20, 14, [
    { grid: PLUM_CARD, at: [1, 3] },
    { grid: LEAF_CARD, at: [9 + gap, 3 - lift] },
    { grid: HOLDING_LEFT, at: [0, 11] },
    { grid: HOLDING_RIGHT, at: [14 + gap, 11 - lift] },
]);
const STEPS_BACK = moved(bodyWith(FAR_REACHES), -5);
const DIRECTOR = {
    name: "design-director",
    slots: { 1: "k", 2: "K", 3: "k", 4: "k", 5: "K", 6: "t", 7: "K", 8: "d", 9: "n", D: "K" },
    head: headOf("n", "m", "K"),
    hat: {
        toward: { grid: HAT_TOWARD$b, at: [-3, -4] },
        away: { grid: HAT_AWAY$b, at: [-2, -4] },
    },
    carries: { grid: THING$9, at: [-8, -12] },
    work: [
        {
            name: "work1",
            grid: HOLDS_AND_REACHES,
            facing: "toward",
            head: [9, 4],
            hand: { item: "open", at: [1, 15] },
            holds: { grid: FINGER$1, at: [27, 15] },
        },
        { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "halfOpen", at: [8, 15] } },
    ],
    scenePoses: [
        { name: "match1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "side", at: [6, 12] } },
        { name: "match2", grid: HOLDS, facing: "toward", head: [10, 5], hand: { item: "nearer", at: [6, 12] } },
        {
            name: "appraise1",
            grid: STEPS_BACK,
            facing: "toward",
            head: [4, 4],
            hand: { item: "away", at: [18, 5] },
            holds: { grid: HAND_AT_CHIN, at: [4, 13] },
        },
        {
            name: "appraise2",
            grid: STEPS_BACK,
            facing: "toward",
            head: [3, 5],
            hand: { item: "away", at: [18, 5] },
            holds: { grid: HAND_AT_CHIN, at: [4, 13] },
        },
    ],
    hand: {
        side: beside(1, 0),
        nearer: beside(-2, 3),
        away: stack(14, 16, [
            { grid: PLUM_CARD, at: [0, 2] },
            { grid: LEAF_CARD, at: [6, 0] },
            { grid: ["KKKK", "999K", "9999", "KKKK"], at: [4, 10] },
        ]),
        open: PLAN_OPEN,
        halfOpen: PLAN_HALF_OPEN,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 1000],
                ["stand", 1200],
                ["work2", 450],
            ],
        },
        {
            name: "match",
            steps: [
                ["match1", 900],
                ["match2", 800],
            ],
        },
        {
            name: "appraise",
            steps: [
                ["appraise1", 1000],
                ["appraise2", 700],
            ],
        },
    ],
};

const HAT_TOWARD$a = `
....KKKKKKK....
..KKHHHHHhHKK..
.KHHHhHHHHhHHK.
.KHHhHHHHHHhHK.
KHHhHHHHHHHHhHK
KHHhHHhHHhHHhHK
KHhHHKKhKKhKHHK
KHhHhK..K..KhHK
KHHhHK.....KHhK
KHHhHK.....KHK.
KHhHHK......K..
KHHhHK.........
KKHHhK.........
..KKK..........
`
    .trim()
    .split("\n");
const HAT_AWAY$a = `
....KKKKKKK....
..KKHhHHHHHKK..
.KHHhHHHhHHHHK.
.KHhHHHHHhHHHK.
KHHhHHHHHHhHHHK
KHhHHHhHHHhHHhK
KHhHHHhHHHHhHhK
KHhHHhHHhHHhHhK
KHHhHhHHhHHhHHK
KHHhHHhHHhHhHHK
KHHhHHhHHhHHhHK
KHhHHhHHhHHhHHK
KKHHhHHhHHhHHKK
..KKKKKKKKKKK..
`
    .trim()
    .split("\n");
const THING$8 = `
KKKKKKKKKKK.
KkRRRRRRRCK.
KkRRHHHRRCTK
KkRRHHHRRCTK
KkRRRRRRRCTK
KkRHHHHHRC9K
KkRRRRRRRC99
KkRRRRRRRC99
KkRRRRRRRCTK
KkkkkkkkkCTK
KKCCCCCCCCTK
.KKKKKKKKKKK
`
    .trim()
    .split("\n");
const OPEN_BOOK = `
.KKKKKKK.KKKKKK.
KRCCCCCCKCCCCCRK
KRCttttCKCttttRK
KRCCCCCCKCCCCCRK
KRCtttCCKCCCCCRK
KRCCCCCCKCCCCCRK
99CttttCKCCCCCRK
99CCCCCCKCCCCCRK
KRRRRRRRKRRRRRRK
.KKKKKKKKKKKKKK.
`
    .trim()
    .split("\n");
const NEW_LINES = `
ttt.
....
tttt
`
    .trim()
    .split("\n");
const REEL = `
.KKKKKKK..
KiiiiiiiK.
KiiHHHiiK.
KiHHHHHiKK
KiHHHHHiiK
KiHHHHHijK
KiiHHHiijK
KjjjjjjjjK
.KKK999KK.
`
    .trim()
    .split("\n");
const TAPE = `
KKKKKKKKKKKKKKKKKKKKK
HHHHHHHHHHHHHHHHHHHTK
KHhKHhKHhKHhKHhKHhKTK
KKKKKKKKKKKKKKKKKKKTK
...................KK
`
    .trim()
    .split("\n");
const ROCKER_LEFT = `
..KKKK......
.K9999K.....
.K99999K....
..KK99HKKKK.
KKKjKKKjjjjK
KjjjjjjjjjjK
KjjjjjjjjTTK
KTTjjjjTTKK.
.KKTTTTKK...
...KKKK.....
`
    .trim()
    .split("\n");
const ROCKER_RIGHT = `
...KKKK.....
..K9999K....
..K99999K...
.KKKK99HKK..
KjjjjKKKjKKK
KjjjjjjjjjjK
KTTjjjjjjjjK
.KKTTjjjjTTK
...KKTTTTKK.
.....KKKK...
`
    .trim()
    .split("\n");
const BLOTS = moved(bodyWith(NEAR_HOLDS, FAR_LIFTS), -4);
const SPREADS = bodyWith(NEAR_HOLDS, FAR_REACHES);
const DOCUMENTER = {
    name: "impeccable-documenter",
    slots: { 1: "l", 2: "l", 3: "C", 4: "L", 5: "l", 6: "k", 7: "K", 8: "d", 9: "b", D: "l" },
    head: headOf("b", "n", "H"),
    hat: {
        toward: { grid: HAT_TOWARD$a, at: [-1, -2] },
        away: { grid: HAT_AWAY$a, at: [-1, -2] },
    },
    carries: { grid: THING$8, at: [-10, -7] },
    work: [
        { name: "work1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "begun", at: [2, 15] } },
        { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "further", at: [2, 15] } },
    ],
    scenePoses: [
        { name: "tape1", grid: SPREADS, facing: "toward", head: [9, 4], hand: { item: "tape", at: [1, 13] } },
        { name: "tape2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "noted", at: [2, 13] } },
        { name: "blot1", grid: BLOTS, facing: "toward", head: [5, 5], hand: { item: "blotted", at: [15, 11] } },
        { name: "blot2", grid: BLOTS, facing: "toward", head: [5, 5], hand: { item: "blottedOn", at: [15, 11] } },
    ],
    hand: {
        tape: stack(31, 10, [
            { grid: TAPE, at: [9, 4] },
            { grid: REEL, at: [0, 0] },
            { grid: ["99", "99"], at: [27, 3] },
        ]),
        noted: stack(21, 14, [
            { grid: OPEN_BOOK, at: [0, 2] },
            { grid: NEW_LINES, at: [10, 6] },
            { grid: PENCIL_AT_WORK, at: [11, 2] },
        ]),
        blotted: stack(17, 18, [
            { grid: OPEN_BOOK, at: [0, 7] },
            { grid: ROCKER_LEFT, at: [4, 0] },
        ]),
        blottedOn: stack(17, 18, [
            { grid: OPEN_BOOK, at: [0, 7] },
            { grid: ROCKER_RIGHT, at: [4, 0] },
        ]),
        begun: stack(21, 12, [
            { grid: OPEN_BOOK, at: [0, 0] },
            { grid: PENCIL_AT_WORK, at: [11, -2] },
        ]),
        further: stack(21, 12, [
            { grid: OPEN_BOOK, at: [0, 0] },
            { grid: NEW_LINES, at: [10, 4] },
            { grid: PENCIL_AT_WORK, at: [11, 1] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 850],
                ["work2", 850],
                ["stand", 1000],
            ],
        },
        {
            name: "tape",
            steps: [
                ["tape1", 1000],
                ["tape2", 800],
            ],
        },
        {
            name: "blot",
            steps: [
                ["blot1", 350],
                ["blot2", 350],
                ["blot1", 350],
                ["blot2", 350],
            ],
        },
    ],
};

const HAT_TOWARD$9 = `
.....KKKKKKK......
...KKkKKKkKKKK....
..KkKKKKKKKKKKKK..
..KKKKKKKKKKKTTTK.
..KrRrRrRrRrKTYYYK
..KRRRRRRRRRKTYYYK
..KKKKKK.....KTTTK
..............KKK.
KKK...............
KHHK..........KKK.
KHHhK........KHHK.
.KHHhK......KHhK..
.KHHHhKKKKKKHhhK..
..KHHHhhhhhhhhK...
...KKKKKKKKKKK....
`
    .trim()
    .split("\n");
const HAT_AWAY$9 = `
.....KKKKKKK......
...KKkKKKkKKKK....
..KkKKKKKKKKKKK...
..KKKKKKKKKKKKK...
..KrRrRrRrRrRrK...
..KRRRRRRRRRRRK...
..KKKKKKKKKKKKK...
..................
.KKKKKKKKKKKKKKK..
KHHHHhHHHHHhhhhK..
KHHHHhHHHHHhhhhK..
.KHHHhHHHHHhhhK...
..KHHhhhhhhhhK....
...KKKKKKKKKK.....
`
    .trim()
    .split("\n");
const THING$7 = `
......KKK..
.....KtTK..
....KtTt99.
...KtTt999.
.KKTTtK99..
KTTTtK.....
KYTTTK.....
KYYTTK.....
YYYYK......
YYYK.......
`
    .trim()
    .split("\n");
const SKIRT$2 = `
..K11111311K
..K11113112K
.K1111K3112K
.K1111K1112K
.KKKKKKKKKKK
`
    .trim()
    .split("\n");
const TORCH_LEVEL = `
............KKK......
.44KKKKKKKKKTTK..YYY.
44440AAA9999KTTYYYYYY
45550BBB9999ttTYYYYYY
.KKKKKKKKKKKTTKYYYYYY
............KKK..YYYY
`
    .trim()
    .split("\n");
const TORCH_LOW = `
.44KKKKK.............
44440AAAKKK..........
45550BBB999KKKK......
.KKKKKKK999TTTTK.....
........KKKtTTTTKYY..
.............KTTKYYYY
..............KKYYYYY
...............KYYYYY
.................YYYY
..................YY.
`
    .trim()
    .split("\n");
const BALL_OF_STRING = `
..KKKKK..
.KCCTTCK.
KCCTTCCTK
KCTTCCTTK
KTTCCTTCK
KTCCTTCCK
.K9999CK.
..KKKKK..
`
    .trim()
    .split("\n");
const REACHES_ALONG = `
44KKKKKKKK....
4440AAAA999K..
455BBBB99999..
2KKKKKKK999K..
........KKK...
`
    .trim()
    .split("\n");
const REACHES_NEAR = `
44KKKK...
4440999K.
45599999.
2KKK999K.
...KKK...
`
    .trim()
    .split("\n");
const STRING = `
CC........
.CC.......
..CC......
...CC.....
...CC.....
....CC....
....CC....
.....CC...
......CCC.
.......CCC
`
    .trim()
    .split("\n");
const SLACK = `
CC...........
.CC..........
..CC.........
...CCC.......
.....CCC.....
.......CC....
........CC...
.........CC..
..........CCC
...........CC
`
    .trim()
    .split("\n");
const FLAG = `
.K..........
KnKKKK...KKK
KnKrrrKKKrrK
KnKrrrrrrrK.
KnKrRrrrrK..
KnKrrRRrrrK.
KnKKrrRRRRRK
KnK.KKKKKKKK
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
KnK.........
.K..........
`
    .trim()
    .split("\n");
const ON_THE_STICK = `
44KKKKK.....
4440AAAKKKK.
455BBBBB999K
2KKKKKKK999K
.......KKKK.
`
    .trim()
    .split("\n");
const ON_THE_STICK_HIGHER = `
.......KKKK.
..KKKKKK999K
44440AAA999K
4455BBBBKKK.
45KKKKKK....
2K..........
`
    .trim()
    .split("\n");
const SEARCHES = moved(bodyWith(NEAR_HANGS), -5);
const FOLLOWS = moved(bodyWith(NEAR_HOLDS), -5);
const PLANTS = moved(bodyWith(NEAR_HANGS), -5);
const FINDER = {
    name: "code-finder",
    slots: { 1: "h", 2: "n", 3: "n", 4: "h", 5: "n", 6: "k", 7: "K", 8: "d", 9: "m", D: "d" },
    head: headOf("m", "d", "K"),
    hat: {
        toward: { grid: HAT_TOWARD$9, at: [-2, -1] },
        away: { grid: HAT_AWAY$9, at: [-2, -1] },
    },
    skirt: { grid: SKIRT$2, at: [1, 18] },
    carries: { grid: THING$7, at: [-9, -2] },
    work: [
        { name: "work1", grid: SEARCHES, facing: "toward", head: [4, 4], hand: { item: "level", at: [11, 13] } },
        { name: "work2", grid: SEARCHES, facing: "toward", head: [5, 5], hand: { item: "low", at: [11, 14] } },
    ],
    scenePoses: [
        { name: "trace1", grid: FOLLOWS, facing: "toward", head: [4, 5], hand: { item: "followed", at: [3, 10] } },
        { name: "trace2", grid: FOLLOWS, facing: "toward", head: [5, 4], hand: { item: "drawnIn", at: [3, 10] } },
        { name: "flag1", grid: PLANTS, facing: "toward", head: [5, 5], hand: { item: "planted", at: [14, 7] } },
        { name: "flag2", grid: PLANTS, facing: "toward", head: [4, 4], hand: { item: "raised", at: [14, 4] } },
    ],
    hand: {
        followed: stack(29, 19, [
            { grid: STRING, at: [19, 8] },
            { grid: BALL_OF_STRING, at: [1, 5] },
            { grid: REACHES_ALONG, at: [11, 5] },
        ]),
        drawnIn: stack(29, 19, [
            { grid: SLACK, at: [16, 8] },
            { grid: BALL_OF_STRING, at: [1, 5] },
            { grid: REACHES_NEAR, at: [11, 5] },
        ]),
        planted: stack(18, 23, [
            { grid: FLAG, at: [6, 1] },
            { grid: ON_THE_STICK, at: [0, 9] },
        ]),
        raised: stack(18, 23, [
            { grid: FLAG, at: [6, 1] },
            { grid: ON_THE_STICK_HIGHER, at: [0, 9] },
        ]),
        level: TORCH_LEVEL,
        low: TORCH_LOW,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 550],
                ["work2", 550],
                ["work1", 550],
                ["stand", 1000],
            ],
        },
        {
            name: "trace",
            steps: [
                ["trace1", 400],
                ["trace2", 400],
                ["trace1", 400],
                ["trace2", 400],
            ],
        },
        {
            name: "flag",
            steps: [
                ["flag1", 500],
                ["flag2", 350],
                ["flag1", 700],
            ],
        },
    ],
};

const HAT_TOWARD$8 = `
........K....
......KKnK...
...KKKnnnKK..
..KnnmnmmmmK.
.KnmmmmmmmmmK
.KmmmmmmKmmKK
.KmmmKKK.KK..
`
    .trim()
    .split("\n");
const HAT_AWAY$8 = `
....K........
...KnKK......
..KKnnnKKKK..
.KmmmmnmnnmK.
.KmmmmmmmmnmK
.KmmmmmmmmmmK
`
    .trim()
    .split("\n");
const TABLET = `
.KKKKKKKKKK.
KTTTTTTTTTTK
KTSSSSSSSSTK
KTSiiiSssSTK
KTSiHiSSSSTK
KTSLLLSssSTK
KTSSSSSSSSTK
99SssssssSTK
99SSSSSSSSTK
KTTTTTTTTTTK
.KKKKKKKKKK.
`
    .trim()
    .split("\n");
const FINGER = `
......KKK.
..KKKK99AK
.K99999AAK
..KKK999BK
....K99KK.
.....KK...
`
    .trim()
    .split("\n");
const LIT = `
PPPP
PssP
PPPP
`
    .trim()
    .split("\n");
const SCRATCHES = `
..KKKK....
.K9999KK..
K9K999AAK.
.K.K9KAABK
....K.KAAK
......K00K
......K45K
.....K445K
.....K445K
....K4445K
...K4445K.
..K4445K..
.44445K...
.4445K....
.455K.....
.KKK......
`
    .trim()
    .split("\n");
const SCRATCHES_ON = `
..........
..KKKK....
.K9999KKK.
K9K999AABK
.K.K9KKAAK
....K.K00K
......K45K
.....K445K
.....K445K
....K4445K
...K4445K.
..K4445K..
.44445K...
.4445K....
.455K.....
.KKK......
`
    .trim()
    .split("\n");
const ONE_ARM$1 = bodyWith(NEAR_HOLDS);
const HELPER = {
    name: "helper",
    slots: { 1: "T", 2: "t", 3: "T", 4: "T", 5: "t", 6: "k", 7: "K", 8: "d", 9: "b", D: "t" },
    head: headOf("b", "n", "m"),
    hat: {
        toward: { grid: HAT_TOWARD$8, at: [0, -2] },
        away: { grid: HAT_AWAY$8, at: [0, -2] },
    },
    work: LOOKING,
    scenePoses: [
        { name: "tap1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "tapped", at: [8, 12] } },
        { name: "tap2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "ready", at: [8, 12] } },
        {
            name: "scratch1",
            grid: ONE_ARM$1,
            facing: "toward",
            head: [9, 4],
            hand: { item: "tablet", at: [8, 14] },
            holds: { grid: SCRATCHES, at: [17, 2] },
        },
        {
            name: "scratch2",
            grid: ONE_ARM$1,
            facing: "toward",
            head: [9, 4],
            hand: { item: "tablet", at: [8, 14] },
            holds: { grid: SCRATCHES_ON, at: [17, 2] },
        },
    ],
    hand: {
        tablet: TABLET,
        ready: stack(20, 14, [
            { grid: TABLET, at: [0, 2] },
            { grid: FINGER, at: [8, 0] },
        ]),
        tapped: stack(20, 14, [
            { grid: TABLET, at: [0, 2] },
            { grid: LIT, at: [6, 5] },
            { grid: FINGER, at: [6, 3] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 2200],
                ["work2", 1700],
                ["work1", 1300],
                ["stand", 900],
            ],
        },
        {
            name: "tap",
            steps: [
                ["tap1", 200],
                ["tap2", 300],
                ["tap1", 200],
                ["tap2", 500],
                ["tap1", 200],
            ],
        },
        {
            name: "scratch",
            steps: [
                ["scratch1", 220],
                ["scratch2", 220],
                ["scratch1", 220],
                ["scratch2", 220],
                ["scratch1", 500],
            ],
        },
    ],
};

const HAT_TOWARD$7 = `
...KKKKKKKKK...
..KCCTCCTCCTK..
.KCTCCTCCTCCCK.
.KCCTCCTCCTCCK.
.KTCCTKKKKKCTK.
.KCCTK.....KCK.
.KCTCK.....KTK.
.KCCTK......K..
.KTCCK.........
.KCCTK.........
.KCTCK.........
.KCCTKKKKKK....
..KKKKCCKCCK...
.....KCCKCCK...
......KKKKK....
`
    .trim()
    .split("\n");
const HAT_AWAY$7 = `
...KKKKKKKKK...
..KTCCTCCTCCK..
.KCCTCCTCCTCTK.
.KCTCCTCCTCCCK.
.KCCTCCTCCTCTK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KCTCCTCCTCCTK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
.KCCTCCTCCTCCK.
.KTCCTCCTCCTCK.
..KKKKKKKKKKK..
`
    .trim()
    .split("\n");
const THING$6 = `
.KKKKKKKK....
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KCCCCCCCCK...
KTCCCCCCTK...
KTTTTTTTTK...
.KKKKKKKK....
....KnmK.....
.....KnmK....
......KnmK...
.......KnmK..
........Kn99.
.........K99.
`
    .trim()
    .split("\n");
const CARD_UP = `
.KKKKKKKKKK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KCCCCCCCCCK
KTCCCCCCCTK
KTTTTTTTTTK
.KKKKKKKKK.
....KnmK...
....KnmK...
....99mK...
....999K...
....KKK....
`
    .trim()
    .split("\n");
const SKIRT$1 = `
..KK6666666K.
..K666666667K
..K666666667K
.K6666666677K
.K6666666677K
.K6666666677K
.KKKKKKKKKKKK
`
    .trim()
    .split("\n");
const FRAME = `
KKKKKKKKK
KnnnnnnnK
KniiiiimK
KniiCiimK
KniLiiimK
KnLLLiLmK
KnLLLLLmK
KmmmmmmmK
KKKKKKKKK
`
    .trim()
    .split("\n");
const OTHER_FRAME = `
KKKKKKKKK
KnnnnnnnK
KnCCCCCmK
KnCRRCCmK
KnCRRCCmK
KnCCCiCmK
KnCCiiimK
KmmmmmmmK
KKKKKKKKK
`
    .trim()
    .split("\n");
const FRAME_BACK = `
KKKKKKKKK
KmmmmmmmK
KmddtddmK
KmdtTtdmK
KmdddddmK
KmdddddmK
KmdddddmK
KmmmmmmmK
KKKKKKKKK
`
    .trim()
    .split("\n");
const LEFT_UP = bodyWith(NEAR_LIFTS, FAR_HANGS);
const HAND = ["999", "999"];
const inHands = (left, right) => stack(20, 13, [
    { grid: left, at: [0, 0] },
    { grid: right, at: [10, 0] },
    { grid: HAND, at: [0, 6] },
    { grid: HAND, at: [16, 6] },
]);
const JUDGE = {
    name: "design-judge",
    slots: { 1: "k", 2: "K", 3: "K", 4: "k", 5: "K", 6: "k", 7: "K", 8: "K", 9: "b", D: "k" },
    head: headOf("b", "n", "T"),
    hat: {
        toward: { grid: HAT_TOWARD$7, at: [-1, -1] },
        away: { grid: HAT_AWAY$7, at: [-1, -1] },
    },
    skirt: { grid: SKIRT$1, at: [1, 18] },
    carries: { grid: THING$6, at: [-10, -14] },
    work: [
        { name: "work1", grid: LIFTS, facing: "toward", head: [9, 4], hand: { item: "up", at: [20, 0] } },
        { name: "work2", grid: HAND_ON_CHIN, facing: "toward", head: [9, 4], carries: [10, 20] },
    ],
    scenePoses: [
        { name: "weigh1", grid: LEFT_UP, facing: "toward", head: [9, 4], hand: { item: "leftUp", at: [0, 0] } },
        { name: "weigh2", grid: LIFTS, facing: "toward", head: [10, 4], hand: { item: "rightUp", at: [0, 0] } },
        { name: "turn1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "oneTurned", at: [6, 15] } },
        { name: "turn2", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "turned", at: [6, 16] } },
    ],
    hand: {
        leftUp: stack(32, 32, [
            { grid: FRAME, at: [0, 4] },
            { grid: ["9999", "9999"], at: [3, 11] },
            { grid: OTHER_FRAME, at: [22, 17] },
            { grid: ["999", "999"], at: [21, 19] },
        ]),
        rightUp: stack(32, 32, [
            { grid: FRAME, at: [1, 17] },
            { grid: ["999", "999"], at: [8, 19] },
            { grid: OTHER_FRAME, at: [23, 4] },
            { grid: ["9999", "9999"], at: [25, 11] },
        ]),
        oneTurned: inHands(FRAME, FRAME_BACK),
        turned: inHands(FRAME_BACK, FRAME_BACK),
        up: CARD_UP,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 1100],
                ["stand", 1100],
                ["work2", 700],
            ],
        },
        {
            name: "weigh",
            steps: [
                ["weigh1", 850],
                ["weigh2", 850],
            ],
        },
        {
            name: "turn",
            steps: [
                ["turn1", 600],
                ["turn2", 900],
            ],
        },
    ],
};

const HAT_TOWARD$6 = `
....KKKKKKKK....
..KKjjjjjjjjKK..
.KjjjjjjHHjjjjK.
.KjjjjjHHHHjjjK.
.KkjjjjHHHHjjkK.
..KkkkkkHHkkkK..
..KkkkkkkkkkkKK.
..KKKKKKKKKKKKKK
......KKKKKKKKKK
`
    .trim()
    .split("\n");
const HAT_AWAY$6 = `
....KKKKKKKK....
..KKjjjjjjjjKK..
.KjjjjjjjjjjjjK.
.KjjjjjjjjjjjjK.
.KkjjjjjjjjjjkK.
..KkkkkkkkkkkK..
..KkkkkkkkkkkKK.
..KKKKKKKKKKKKKK
`
    .trim()
    .split("\n");
const THING$5 = `
..KKKKKK.
..KCCCCCK
..KCtttCK
..KCCCC99
..KCttC99
..KCCCCCK
..KCtttCK
..KCCCCCK
..KCttCCK
..KCCCCCK
.KKCtttCK
KCCCCCCK.
KKKKKKK..
`
    .trim()
    .split("\n");
const LIST_HIGH = `
.....KKKKKKKKKK..
....KCCCCCCCCCK..
....KCttttCCCCK..
....KCCCCCCCCCK..
....99tttttttC99.
....99CCCCCCCC99.
....KCtttCCCCCK..
....KCCCCCCCCCK..
....KCttttttCCK..
....KCCCCCCCCCK..
....KCttttCCCCK..
....KCCCCCCCCCK..
.KKKKCtttttttCK..
KCCTKCCCCCCCCCK..
KCKCCCCCCCCCCKK..
KKKKKKKKKKKKKK...
`
    .trim()
    .split("\n");
const LIST_LOW = `
.....KKKKKKKKKK..
....KCCCCCCCCCK..
....KCtttttttCK..
....KCCCCCCCCCK..
....99tttCCCCC99.
....99CCCCCCCC99.
....KCttttttCCK..
....KCCCCCCCCCK..
....KCttttCCCCK..
....KCCCCCCCCCK..
....KCtttttttCK..
....KCCCCCCCCCK..
.KKKKCtttCCCCCK..
KCCTKCCCCCCCCCK..
KCKCCCCCCCCCCKK..
KKKKKKKKKKKKKK...
`
    .trim()
    .split("\n");
const ONE_FINGER = `
KKK.....
K9K.....
K9K.....
K9KKKK..
K99K9K9K
K999999K
K999999K
.K9999K.
`
    .trim()
    .split("\n");
const TWO_FINGERS = `
KKKKK...
K9K9K...
K9K9K...
K9K9KKK.
K9999K9K
K999999K
K999999K
.K9999K.
`
    .trim()
    .split("\n");
const THREE_FINGERS = `
KKKKKKK.
K9K9K9K.
K9K9K9K.
K9K9K9KK
K999999K
K999999K
K999999K
.K9999K.
`
    .trim()
    .split("\n");
const ROLL = `
.KKKKKKKKKKKK.
KCCCCCCCCKTTTK
9CCCCCCCCKTKT9
9CCCCCCCCKTTT9
KTTTTTTTTTKKKK
.KKKKKKKKKKKK.
`
    .trim()
    .split("\n");
const LONG_TAIL = `
KttttCCCCK..
KCCCCCCCCK..
KtttttttCK..
KCCCCCCCCK..
KtttCCCCCK..
KCCCCCCCCKK.
KttttttCCCCK
KKCCCCCCCCCK
.KKKKKKKKKK.
`
    .trim()
    .split("\n");
const SHORT_TAIL = `
KtttttttCK
KCCCCCCCCK
KtttCCCCCK
KCCCCCCCCK
KKKKKKKKKK
`
    .trim()
    .split("\n");
const LAST_OF_IT = `
KtttCCCCCK
KKKKKKKKKK
`
    .trim()
    .split("\n");
const COUNTS = moved(bodyWith(NEAR_HANGS, FAR_LIFTS), -2);
const OWNER_STEPS = {
    name: "owner-steps",
    slots: { 1: "j", 2: "k", 3: "H", 4: "j", 5: "k", 6: "k", 7: "K", 8: "K", 9: "n", D: "k" },
    head: headOf("n", "m", "K"),
    hat: {
        toward: { grid: HAT_TOWARD$6, at: [-1, -4] },
        away: { grid: HAT_AWAY$6, at: [-1, -4] },
    },
    carries: { grid: THING$5, at: [-7, -3] },
    work: [
        { name: "work1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "list", at: [5, 14] } },
        { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "pulled", at: [5, 14] } },
    ],
    scenePoses: [
        {
            name: "count1",
            grid: COUNTS,
            facing: "toward",
            head: [7, 4],
            carries: [8, 20],
            hand: { item: "one", at: [21, 5] },
        },
        {
            name: "count2",
            grid: COUNTS,
            facing: "toward",
            head: [7, 4],
            carries: [8, 20],
            hand: { item: "two", at: [21, 5] },
        },
        {
            name: "count3",
            grid: COUNTS,
            facing: "toward",
            head: [7, 4],
            carries: [8, 20],
            hand: { item: "three", at: [21, 5] },
        },
        { name: "roll1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "long", at: [7, 14] } },
        { name: "roll2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "short", at: [7, 14] } },
        { name: "roll3", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "rolled", at: [7, 14] } },
    ],
    hand: {
        one: ONE_FINGER,
        two: TWO_FINGERS,
        three: THREE_FINGERS,
        long: stack(14, 14, [
            { grid: LONG_TAIL, at: [1, 5] },
            { grid: ROLL, at: [0, 0] },
        ]),
        short: stack(14, 14, [
            { grid: SHORT_TAIL, at: [1, 5] },
            { grid: ROLL, at: [0, 0] },
        ]),
        rolled: stack(14, 14, [
            { grid: LAST_OF_IT, at: [1, 5] },
            { grid: ROLL, at: [0, 0] },
        ]),
        list: LIST_HIGH,
        pulled: LIST_LOW,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 950],
                ["work2", 950],
                ["stand", 900],
            ],
        },
        {
            name: "count",
            steps: [
                ["count1", 550],
                ["count2", 550],
                ["count3", 700],
            ],
        },
        {
            name: "roll",
            steps: [
                ["roll1", 450],
                ["roll2", 450],
                ["roll3", 700],
            ],
        },
    ],
};

const HAT_TOWARD$5 = `
....KKKKKKKK....
..KKkkKKkkKKKK..
.KkkKKkkKKkkKKK.
KKkKKKKKKKKkKKKK
KkkKKkkKKkkKKkkK
KkKKkkKKkkKKkkKK
KKKkkKKKKKKKKKKK
KkkKKKK....KKkKK
KkKKK........KK.
KKKkK...........
KkkKK...........
.KKK............
`
    .trim()
    .split("\n");
const HAT_AWAY$5 = `
....KKKKKKKK....
..KKKKkkKKkkKK..
.KKKkkKKkkKKkkK.
KKKKkKKKKKKKKkKK
KkkKKkkKKkkKKkkK
KKkkKKkkKKkkKKkK
KKKKKKKKKkkKKKKK
KKkKKkkKKKKKkkKK
.KKkkKKkkKKkkKK.
.KKKKKkkKKkKKKK.
..KKkKKKKkkKKK..
....KKKKKKKK....
`
    .trim()
    .split("\n");
const THING$4 = `
...KKKKKK...
.KKnnnnnnKK.
KnRRnnjjnnnK
KnRRnnjjnHHK
KnnnnnnnnHH9
KnLLnnKKnn99
KnLLnnKKnn99
.KnnCCnnnnK.
..KKKKKKKK..
`
    .trim()
    .split("\n");
const SKIRT = `
..CCCCCCT.
.KCRRCCCTK
.KCRCCjjTK
.KCCHHCjTK
.KCCHCCCTK
..KKKKKKK.
`
    .trim()
    .split("\n");
const BRUSH_UP = `
......KKK.
.....KRRRK
....KRrRRK
....KRRRRK
...KTTRKK.
..KnnTK...
.KnnKK....
999K......
9999......
.KKK......
`
    .trim()
    .split("\n");
const BRUSH_DOWN = `
9KK........
99nKKK.....
999nnnKKKK.
.KKnnTTRRRK
...KKTRRrRK
.....KRRRRK
......KRRK.
.......KK..
`
    .trim()
    .split("\n");
const MIXES = `
..........KK
.........KnK
.....KKKKnK.
....K99999K.
....K9999K..
...KTT99K...
..KTTKKK....
.KRRK.......
KRrRK.......
KRRK........
.KK.........
`
    .trim()
    .split("\n");
const MIXED = `
RRjj.
RRRjj
.RRR.
`
    .trim()
    .split("\n");
const MIXED_FURTHER = `
.RRRR.
RRrRRR
RRRrRR
.RRRR.
`
    .trim()
    .split("\n");
const SHEET$1 = `
KKKKKKKKKKKKKKKKK
KLLLLLLLLLLLLLLLK
KLLLLLLLLLLLLLLLK
KLLLLLLLLLLLLLLLK
KLLLLLLLLLLLKKKKK
KLLLLLLLLLKKK....
KLLLLLLLLLLLKKKKK
99LLLLLLLLLLLLLLK
99LLLLLLLLLLLLLLK
KLLLLLLLLLLLLLLLK
KllllllllllllllLK
KKKKKKKKKKKKKKKKK
`
    .trim()
    .split("\n");
const SCISSORS = `
KKK.........KKK..
KCCKK......KRRRK.
.KKCCKK....KR9RK.
...KKCCKKKKKRR999
.....KKCttKKK9999
...KKCCKKKKKRR999
.KKCCKK....KR9RK.
KCCKK......KRRRK.
KKK.........KKK..
`
    .trim()
    .split("\n");
const SCISSORS_SHUT = `
............KKK..
...........KRRRK.
.KKKKKKKKK.KR9RK.
KCCCCCCCTTKKRR999
KCTTTTTTttKKK9999
.KKKKKKKKKKKRR999
...........KR9RK.
...........KRRRK.
............KKK..
`
    .trim()
    .split("\n");
const LEAF = `
.....K.....
....KLK....
...KLLLK...
..KLLlLLK..
.KLLLlLLLK.
.KLLLlLLLK.
.KLlLlLlLK.
.KLLlllLLK.
..KLLlLLK..
...KKlKK...
....KlK....
...999K....
...9999....
`
    .trim()
    .split("\n");
const SCISSORS_DOWN = `
.KKK.KKK.
KRRRKRRRK
KR9RKR9RK
KRRRKRRRK
.KKRKRKK.
...KtK...
...KTK...
...KTK...
...KTK...
...KTK...
....K....
`
    .trim()
    .split("\n");
const PALETTE_HELD = `
...KKKKKKKK...
.KKnnnnnnnnKK.
KnRRnnnnnnjjnK
KnRRnnnnnnjjnK
KnnnnnnnnnnnnK
KnLLnnnnnnHHnK
99LLnnnnnnHHnK
99nnCCnnnnnnK.
.KKnnnnnnKKK..
...KKKKKK.....
`
    .trim()
    .split("\n");
const PRODUCER = {
    name: "impeccable-asset-producer",
    slots: { 1: "C", 2: "T", 3: "C", 4: "i", 5: "j", 6: "j", 7: "k", 8: "d", 9: "m", D: "T" },
    head: headOf("m", "d", "K"),
    hat: {
        toward: { grid: HAT_TOWARD$5, at: [-1, -4] },
        away: { grid: HAT_AWAY$5, at: [-2, -4] },
    },
    skirt: { grid: SKIRT, at: [2, 17] },
    carries: { grid: THING$4, at: [-10, -5] },
    work: [
        {
            name: "work1",
            grid: RUBS$1,
            facing: "toward",
            head: [9, 4],
            carries: [10, 20],
            hand: { item: "up", at: [20, 7] },
        },
        {
            name: "work2",
            grid: RUBS$1,
            facing: "toward",
            head: [9, 4],
            carries: [10, 20],
            hand: { item: "down", at: [21, 13] },
        },
    ],
    scenePoses: [
        { name: "mix1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "mixed", at: [3, 13] } },
        { name: "mix2", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "mixedOn", at: [3, 13] } },
        { name: "cut1", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "open", at: [4, 15] } },
        { name: "cut2", grid: HOLDS, facing: "toward", head: [9, 4], hand: { item: "shut", at: [4, 15] } },
        { name: "cut3", grid: LIFTS, facing: "toward", head: [9, 4], hand: { item: "cutOut", at: [6, 0] } },
    ],
    hand: {
        mixed: stack(20, 16, [
            { grid: PALETTE_HELD, at: [0, 5] },
            { grid: MIXED, at: [5, 8] },
            { grid: MIXES, at: [6, 0] },
        ]),
        mixedOn: stack(20, 16, [
            { grid: PALETTE_HELD, at: [0, 5] },
            { grid: MIXED_FURTHER, at: [4, 8] },
            { grid: MIXES, at: [3, 1] },
        ]),
        open: stack(24, 14, [
            { grid: SHEET$1, at: [0, 0] },
            { grid: SCISSORS, at: [6, 1] },
        ]),
        shut: stack(24, 14, [
            { grid: SHEET$1, at: [0, 0] },
            { grid: SCISSORS_SHUT, at: [6, 1] },
        ]),
        cutOut: stack(26, 32, [
            { grid: LEAF, at: [15, 1] },
            { grid: SCISSORS_DOWN, at: [0, 17] },
        ]),
        up: BRUSH_UP,
        down: BRUSH_DOWN,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 340],
                ["work2", 340],
                ["work1", 340],
                ["work2", 340],
                ["stand", 1000],
            ],
        },
        {
            name: "mix",
            steps: [
                ["mix1", 380],
                ["mix2", 380],
                ["mix1", 380],
                ["mix2", 380],
            ],
        },
        {
            name: "cut",
            steps: [
                ["cut1", 350],
                ["cut2", 350],
                ["cut3", 900],
            ],
        },
    ],
};

const HAT_TOWARD$4 = `
.........KKK.KKK.
.....KKKKTCTKTCTK
....KmmdKTTTKTTTK
.KK.KKKKKKKKKKKKK
KmmKKdmmddddddddK
KmdrrddddddddddKK
KmdrrddddKdKKdK..
KmdKKddK.........
KmddKKKK.........
.KmdK............
.KmdK............
..KKK............
`
    .trim()
    .split("\n");
const HAT_AWAY$4 = `
..........KK.KKK.
.......KKKTCKTCK.
......KddKKKKKKK.
.....KdddddddddK.
.....KdmmddddddK.
.....KdmdddddddK.
.....KdddrrddddK.
.....KddKmmKdddK.
.....KddKmdKdd...
......KKKmdKd....
.......KKmdKK....
........KmdK.....
........KmdK.....
.........KK......
`
    .trim()
    .split("\n");
const THING$3 = `
.KK.
KjjK
KjjK
KjjK
KKKK
KCTK
KCTK
KCTK
KCTK
KjjK
.KK.
`
    .trim()
    .split("\n");
const NOTES = `
KKKKKKKKK
KjjjjjjjK
KCCCCCCCK
KCiiiiCCK
KCCCCCCCK
KCiiCCCCK
KCCCCCCCK
99CCCCCCK
99CCCCCCK
KKKKKKKKK
`
    .trim()
    .split("\n");
const NOTES_LONGER = `
KKKKKKKKK
KjjjjjjjK
KCCCCCCCK
KCiiiiCCK
KCCCCCCCK
KCiiiiiCK
KCCCCCCCK
99CCCCCCK
99CCCCCCK
KKKKKKKKK
`
    .trim()
    .split("\n");
const MARKER_AT_WORK = `
.......KKK
......KjjK
.....KCTjK
....KCTKK.
...KCTK...
.K99TK....
.K9999K...
KK9999K...
j.KKKK....
`
    .trim()
    .split("\n");
const WHITEBOARD = `
KK..................
KTKK................
KTTTKK..............
KTCjTTKK............
KTCjjjTTKK..........
KTCjiijCTTKK........
KTCjiijCCCTTKK......
KTCjiijKCCKCTTKK....
KTCCjjjCKKKKCRTTKK..
KTCCCCjCCCKKKRRRTTKK
KTCCCCCCCCKKKRrrRCTK
KTCCCCCCCCKKCRrrRCTK
KTCCCCCCCCCCCRrrRCTK
KtTTCCCCCCCCCCRRRCTK
KKttTTCCCCCCClCKRCTK
..KKttTTCCCCClllCCTK
..KtKKttTTCCClLLllTK
..KtK.KKttTTCCllLlTK
..KtK...KKttTTCCllTK
..KtK.....KKttTTCCTK
..KtK.......KKttTTTK
..KtK.........KKttTK
.KKKKK..........KKtK
.KtttK..........KtKK
.KKKKK..........KtK.
................KtK.
................KtK.
................KtK.
................KtK.
...............KKKKK
...............KtttK
...............KKKKK
`
    .trim()
    .split("\n");
const LINE_BEGUN = `
C..
CC.
CCC
CCC
CC.
`
    .trim()
    .split("\n");
const BOX_RUBBED = `
C..C....
.CCCC.C.
...CCCCC
...CCCCC
...CC.TC
......CC
.......T
`
    .trim()
    .split("\n");
const BOX_GONE = `
C..C......
.CCCC.C...
...CCCCCC.
...CCCCTC.
...CC.TCTC
......CCCC
.......T..
`
    .trim()
    .split("\n");
const DRAWS = `
.............K...
............KjK..
...........KjCK..
..........KCTK...
........KK9TK....
.......K9999K....
.....KKA999K.....
....KAAABKK......
.444K00BK........
444440BKK........
124455K..........
.2KKKK...........
`
    .trim()
    .split("\n");
const DRAWS_FURTHER = `
...............K.
..............KjK
.............KjCK
............KCTK.
..........KK9TK..
.........K9999K..
.......KKA999K...
.....KKAAABKK....
.444K00AABK......
4444400BKK.......
124455KK.........
.2KKKK...........
`
    .trim()
    .split("\n");
const RUBS = `
.........KK.....
........KnnKK...
........KnnnnKK.
........KttnnnnK
......KK9KKttnnK
.....KA99K.KKttK
.....KAAK....KK.
....KAABK.......
.444K00K........
444440BK........
124455K.........
.2KKKK..........
`
    .trim()
    .split("\n");
const RUBS_FURTHER = `
..............KK.....
.............KnnKK...
.............KnnnnKK.
.........KK99KttnnnnK
........K99999KKttnnK
.......KA999KK..KKttK
.....KKAAAKK......KK.
.444K00AABK..........
4444400BKK...........
124455KK.............
.2KKKK...............
`
    .trim()
    .split("\n");
const MARKER_IN_FIST = `
.....KKK
....KjjK
...KKTjK
..KCTKK.
.9CTK...
99TK....
`
    .trim()
    .split("\n");
const boardWith = (...changes) => stack(WHITEBOARD[0]?.length ?? 0, WHITEBOARD.length, [{ grid: WHITEBOARD, at: [0, 0] }, ...changes]);
const AT_THE_BOARD = stack(44, 32, [{ grid: bodyWith(NEAR_HANGS), at: [0, 0] }]);
const STEPPED_BACK = stack(44, 32, [{ grid: bodyWith(), at: [-4, 0] }]);
const PONDERS = stack(20, 15, [
    { grid: HAND_AT_CHIN, at: [0, 5] },
    { grid: MARKER_IN_FIST, at: [11, 1] },
]);
const RESEARCHER = {
    name: "researcher",
    slots: { 1: "H", 2: "h", 3: "C", 4: "H", 5: "h", 6: "j", 7: "k", 8: "K", 9: "b", 0: "C", A: "b", B: "n", D: "d" },
    head: headOf("b", "n", "d"),
    hat: {
        toward: { grid: HAT_TOWARD$4, at: [-4, -2] },
        away: { grid: HAT_AWAY$4, at: [-4, -2] },
    },
    carries: { grid: THING$3, at: [-3, -6] },
    work: [
        { name: "work1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "notes", at: [9, 13] } },
        { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "longer", at: [9, 13] } },
    ],
    scenePoses: [
        {
            name: "draw1",
            grid: AT_THE_BOARD,
            facing: "toward",
            head: [9, 4],
            hand: { item: "board", at: [23, 0] },
            holds: { grid: DRAWS_FURTHER, at: [18, 7] },
        },
        {
            name: "draw2",
            grid: AT_THE_BOARD,
            facing: "toward",
            head: [9, 4],
            hand: { item: "begun", at: [23, 0] },
            holds: { grid: DRAWS, at: [18, 7] },
        },
        {
            name: "erase1",
            grid: AT_THE_BOARD,
            facing: "toward",
            head: [9, 4],
            hand: { item: "rubbed", at: [23, 0] },
            holds: { grid: RUBS, at: [18, 9] },
        },
        {
            name: "erase2",
            grid: AT_THE_BOARD,
            facing: "toward",
            head: [9, 4],
            hand: { item: "gone", at: [23, 0] },
            holds: { grid: RUBS_FURTHER, at: [18, 8] },
        },
        {
            name: "ponder1",
            grid: STEPPED_BACK,
            facing: "toward",
            head: [5, 4],
            hand: { item: "board", at: [23, 0] },
            holds: { grid: PONDERS, at: [5, 8] },
        },
        {
            name: "ponder2",
            grid: STEPPED_BACK,
            facing: "up",
            head: [4, 4],
            hand: { item: "board", at: [23, 0] },
            holds: { grid: PONDERS, at: [5, 8] },
        },
    ],
    hand: {
        notes: stack(17, 13, [
            { grid: NOTES, at: [0, 1] },
            { grid: MARKER_AT_WORK, at: [5, 0] },
        ]),
        longer: stack(17, 13, [
            { grid: NOTES_LONGER, at: [0, 1] },
            { grid: MARKER_AT_WORK, at: [5, 2] },
        ]),
        board: WHITEBOARD,
        begun: boardWith({ grid: LINE_BEGUN, at: [10, 7] }),
        rubbed: boardWith({ grid: BOX_RUBBED, at: [7, 7] }),
        gone: boardWith({ grid: BOX_GONE, at: [7, 7] }),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 380],
                ["work2", 380],
                ["work1", 380],
                ["work2", 380],
                ["stand", 1000],
            ],
        },
        {
            name: "draw",
            steps: [
                ["draw1", 500],
                ["draw2", 300],
                ["draw1", 700],
            ],
        },
        {
            name: "erase",
            steps: [
                ["erase1", 300],
                ["erase2", 300],
                ["erase1", 300],
                ["erase2", 300],
            ],
        },
        {
            name: "ponder",
            steps: [
                ["ponder1", 900],
                ["ponder2", 900],
            ],
        },
    ],
};

const HAT_TOWARD$3 = `
....KKKKKKK..
..KKtTTttttK.
.KtTttttKKttK
.KTttttKaaKK.
.KttttKaaa...
.KttKK.......
.............
.............
......ttttt..
.............
...KKKKKKKK..
....KRRKRRK..
.....KKCKK...
.....KCCCK...
......KCK....
`
    .trim()
    .split("\n");
const HAT_AWAY$3 = `
....KKKKKKK..
..KKttttTTKK.
.KttttttttTtK
.KtttttttttTK
`
    .trim()
    .split("\n");
const DUSTER = `
.KK.KK.KK.KK
KrrKrrKrrKrK
KrrCrrCrrCrK
.KrCrrCrrCrK
.KrrCrCrCrK.
.KRrCrCrCrK.
..KrrCCCrK..
..KRrrCrRK..
...KRrrRK...
...KRRRK....
...KnKK.....
..KnnK......
99nK........
999.........
KKK.........
`
    .trim()
    .split("\n");
const DUST = `
TT....C
....T.C
.C..T..
.CC....
`
    .trim()
    .split("\n");
const GLOVE = `
.KKKK.
KCCCCK
CCCCCK
CCCTK.
KKKK..
`
    .trim()
    .split("\n");
const FINGER_UP = `
.KKK....
KttKK...
KttCK...
KCCTK...
KCCTKKK.
KCCKCCCK
KCCCCCCK
KCCCCTTK
.KCCCTK.
`
    .trim()
    .split("\n");
const RUBBED_OFF = `
........
........
.KKKKK..
KCCKCCK.
KCKCCCCK
.KCCCCCK
KCCCCCTK
KCCCCTTK
.KCCCTK.
`
    .trim()
    .split("\n");
const FALLING = `
tt.
.t.
...
.tt
`
    .trim()
    .split("\n");
const LIGHT = `
...Y..Y
..Y..Y.
.Y..Y..
Y..Y...
`
    .trim()
    .split("\n");
const NUDGES = `
......C.C
.....C..C
.........
.KKKK....
KCCCCKKK.
CCCCCCCCK
KCCCTKKK.
.KKKK....
.........
.....C..C
......C.C
`
    .trim()
    .split("\n");
const WITHDRAWN = `
.KKK.
KCCCK
KCCCK
KCCTK
.KKK.
`
    .trim()
    .split("\n");
const REVIEWER = {
    name: "impeccable-finish-reviewer",
    slots: { 1: "K", 2: "K", 3: "C", 4: "k", 5: "K", 6: "t", 7: "K", 8: "K", 9: "C", D: "k" },
    head: headOf("a", "b", "t"),
    hat: {
        toward: { grid: HAT_TOWARD$3, at: [0, -1] },
        away: { grid: HAT_AWAY$3, at: [0, -1] },
    },
    carries: { grid: DUSTER.map((row) => [...row].reverse().join("")), at: [-9, -12] },
    work: [
        { name: "work1", grid: RUBS$1, facing: "toward", head: [9, 4], hand: { item: "duster", at: [20, 2] } },
        { name: "work2", grid: RUBS$1, facing: "toward", head: [9, 4], hand: { item: "dusting", at: [20, 4] } },
        {
            name: "work3",
            grid: REACHES,
            facing: "toward",
            head: [9, 5],
            carries: [10, 20],
            hand: { item: "glove", at: [26, 14] },
        },
    ],
    scenePoses: [
        {
            name: "inspect1",
            grid: LIFTS,
            facing: "up",
            head: [9, 4],
            carries: [10, 20],
            hand: { item: "finger", at: [22, 0] },
        },
        {
            name: "inspect2",
            grid: LIFTS,
            facing: "toward",
            head: [10, 4],
            carries: [10, 20],
            hand: { item: "rubbed", at: [22, 0] },
        },
        {
            name: "straighten1",
            grid: REACHES,
            facing: "toward",
            head: [12, 5],
            carries: [10, 20],
            hand: { item: "nudged", at: [23, 11] },
        },
        {
            name: "straighten2",
            grid: RUBS$1,
            facing: "up",
            head: [8, 4],
            carries: [10, 20],
            hand: { item: "withdrawn", at: [21, 16] },
        },
    ],
    hand: {
        finger: stack(10, 14, [
            { grid: LIGHT, at: [3, 0] },
            { grid: FINGER_UP, at: [1, 5] },
        ]),
        rubbed: stack(10, 20, [
            { grid: LIGHT, at: [3, 0] },
            { grid: RUBBED_OFF, at: [1, 5] },
            { grid: FALLING, at: [6, 15] },
        ]),
        nudged: NUDGES,
        withdrawn: WITHDRAWN,
        duster: DUSTER,
        dusting: stack(12, 17, [
            { grid: DUSTER, at: [0, 0] },
            { grid: DUST, at: [5, 12] },
        ]),
        glove: GLOVE,
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 220],
                ["work2", 220],
                ["work1", 220],
                ["work2", 220],
                ["stand", 1000],
                ["work3", 850],
            ],
        },
        {
            name: "inspect",
            steps: [
                ["inspect1", 1000],
                ["inspect2", 700],
            ],
        },
        {
            name: "straighten",
            steps: [
                ["straighten1", 500],
                ["straighten2", 700],
                ["straighten1", 500],
            ],
        },
    ],
};

const HAT_TOWARD$2 = `
......K...KK....K...
..K..KrK.KrK...KrK..
.KrK.KrrKrrK..KrrK..
.KrrKrrrrrrrKKrrK.K.
..KrrrrRrrrrrrrrKKrK
KKKrrRrrrrRrrrrrrrrK
KrrrrrrrRrrrrRrrrrK.
.KrRrrRrrrrrrrrrRrK.
..KrrrrrrrRrrrrrrrrK
KKrrRrrrKKrKKrKKrrrK
KrrrrrKK..K..K..KrK.
.KKrRrK..........KrK
..KrrrK...........K.
.KrRrrK.............
KrrKrrK.............
KKK.KrK.............
.....K..............
`
    .trim()
    .split("\n");
const HAT_AWAY$2 = `
...K....KK...K......
..KrK...KrK.KrK..K..
..KrrK..KrrKrrK.KrK.
.K.KrrKKrrrrrrrKrrK.
KrKKrrrrrrrrRrrrrK..
KrrrrrrrrRrrrrRrrKKK
.KrrrrRrrrrRrrrrrrrK
.KrRrrrrrrrrrrRrrRK.
KrrrrrrrRrrrrrrrrK..
KrrrRrrrrrrRrrrRrrKK
.KrrrrrrRrrrrrrrrrrK
KrKrrRrrrrrRrrRrKKK.
.K.KrrrrrRrrrrrrK...
...KrRrKrrrKrrRrK...
..KrrKKrrKKrrKrrK...
..KKK.KrK.KrK.KrK...
.......K...K...K....
`
    .trim()
    .split("\n");
const THING$2 = `
...KKKKKKKKK
..KrrrrCiiiK
.KrrrrrCiiiK
.KrrrrCiiiiK
KrrrrrCiii99
KrrrrCiiii99
KRRRRCjjjjK.
KKKKKKKKKK..
`
    .trim()
    .split("\n");
const ERASER = `
.KKKKKKK....
KiiiiCrrKK..
KiiiiCrrrrK.
KiiiiCrrrrrK
99iiiCrrrrrK
999iiCrrrrrK
.KKjjCrrrrrK
...KKKRRRRRK
.....KKKKKKK
`
    .trim()
    .split("\n");
const CRUMBS = `
r..rr.
rr....
...rr.
`
    .trim()
    .split("\n");
const GRIN = `
KCCCCCK
`
    .trim()
    .split("\n");
const PALM = `
44KKK.........
4440AAKKKKKK..
455BBAA99999K.
2KKKKBB99999K.
.....KKKKKKK..
`
    .trim()
    .split("\n");
const BLOWN = `
.......rK...
CCC......rr.
....KK...KK.
CCCKrrK.....
..KrRrrKrK..
.KrRrRrrK...
`
    .trim()
    .split("\n");
const BLOWN_AWAY = `
......rK..rr
CC......r.KK
.....rr.rK..
CCCC.KK...rK
........rr..
CC....rK.KK.
`
    .trim()
    .split("\n");
const LIPS = `
aK
aK
`
    .trim()
    .split("\n");
const DUSTPAN = `
.....KKKK...
....KnnK....
...KnnK.....
KKKnnK......
KjjKK.......
KijjKK......
KiijjjKKK...
KiiijjjjjKKK
KTTTTTTTTTTK
KKKKKKKKKKKK
`
    .trim()
    .split("\n");
const BROOM = `
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
...KnK...
..KRRRK..
.KHHhHhK.
.KHhHHhK.
KHHhHhHhK
KHhHHhHhK
KHhHhHHhK
KHhHhHHhK
KKKKKKKKK
`
    .trim()
    .split("\n");
const BROOM_SWUNG = `
......KnK
......KnK
......KnK
......KnK
.....KnK.
.....KnK.
.....KnK.
.....KnK.
....KnK..
....KnK..
....KnK..
..KRRRK..
.KHHhHhK.
.KHhHhK..
KHhHhHhK.
KHhHhHK..
KHhHhHK..
KHhHhK...
KKKKKK...
`
    .trim()
    .split("\n");
const SWEPT = `
r..rr.
rrrKrr
`
    .trim()
    .split("\n");
const BLOWS = moved(bodyWith(NEAR_HANGS), -3);
const SWEEPS = bodyWith(NEAR_HANGS, FAR_REACHES);
const SWEEPS_CLOSER = bodyWith(NEAR_HANGS);
const SICKO = {
    name: "comment-sicko",
    slots: { 1: "T", 2: "t", 3: "T", 4: "T", 5: "t", 6: "j", 7: "k", 8: "C", 9: "a", A: "a", B: "b", D: "t" },
    head: headOf("a", "b", "R"),
    hat: {
        toward: { grid: HAT_TOWARD$2, at: [-3, -4] },
        away: { grid: HAT_AWAY$2, at: [-4, -4] },
    },
    carries: { grid: THING$2, at: [-10, -5] },
    work: [
        {
            name: "work1",
            grid: RUBS$1,
            facing: "toward",
            head: [9, 4],
            hand: { item: "eraser", at: [20, 9] },
            holds: { grid: GRIN, at: [13, 12] },
        },
        {
            name: "work2",
            grid: RUBS$1,
            facing: "toward",
            head: [9, 5],
            hand: { item: "rubbed", at: [19, 11] },
            holds: { grid: GRIN, at: [13, 13] },
        },
    ],
    scenePoses: [
        { name: "blow1", grid: BLOWS, facing: "toward", head: [6, 4], hand: { item: "blown", at: [16, 10] } },
        { name: "blow2", grid: BLOWS, facing: "toward", head: [7, 5], hand: { item: "blownAway", at: [16, 10] } },
        { name: "sweep1", grid: SWEEPS, facing: "toward", head: [9, 4], hand: { item: "wide", at: [0, 0] } },
        { name: "sweep2", grid: SWEEPS_CLOSER, facing: "toward", head: [9, 5], hand: { item: "swept", at: [0, 0] } },
    ],
    hand: {
        blown: stack(16, 12, [
            { grid: PALM, at: [0, 5] },
            { grid: BLOWN, at: [4, 1] },
            { grid: LIPS, at: [1, 2] },
        ]),
        blownAway: stack(16, 12, [
            { grid: PALM, at: [0, 5] },
            { grid: BLOWN_AWAY, at: [4, 0] },
            { grid: LIPS, at: [2, 3] },
        ]),
        wide: stack(32, 32, [
            { grid: DUSTPAN, at: [2, 20] },
            { grid: ["99", "99"], at: [8, 19] },
            { grid: SWEPT, at: [15, 27] },
            { grid: BROOM, at: [22, 11] },
            { grid: ["999", "999"], at: [26, 16] },
        ]),
        swept: stack(32, 32, [
            { grid: DUSTPAN, at: [2, 20] },
            { grid: ["99", "99"], at: [8, 19] },
            { grid: SWEPT, at: [11, 26] },
            { grid: BROOM_SWUNG, at: [16, 11] },
            { grid: ["44KK.", "444K9", "45599", ".KKK."], at: [19, 15] },
        ]),
        eraser: ERASER,
        rubbed: stack(12, 13, [
            { grid: ERASER, at: [0, 0] },
            { grid: CRUMBS, at: [6, 10] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 190],
                ["work2", 190],
                ["work1", 190],
                ["work2", 190],
                ["work1", 190],
                ["work2", 190],
                ["stand", 1100],
            ],
        },
        {
            name: "blow",
            steps: [
                ["blow1", 500],
                ["blow2", 500],
                ["blow1", 400],
                ["blow2", 400],
            ],
        },
        {
            name: "sweep",
            steps: [
                ["sweep1", 320],
                ["sweep2", 320],
                ["sweep1", 320],
                ["sweep2", 320],
            ],
        },
    ],
};

const HAT_TOWARD$1 = `
..........K.
.........KRK
....KKK.KRK.
...KmmmKHK..
..KnnnKHK...
.KmnnKHKmd..
.KmmKHKmmd..
.KmKHKmmdd..
..KHKmmdd...
.KnKmmdK....
KdK.KKK.....
.K..........
`
    .trim()
    .split("\n");
const HAT_AWAY$1 = `
..........K.
.........KRK
....KKK.KRK.
...KmmmKHK..
..KnnnKHK...
.KmnnKHKmd..
.KmmKHKmmd..
.KmKHKmmdd..
..KHKmmdd...
.KnKmmdd....
KdK.ddd.....
.K..........
`
    .trim()
    .split("\n");
const THING$1 = `
.KtKtKtKtKK.
KCCCCCCCCCK.
KCCCCrrCCCK.
KCCCrCCrCCK.
KCCCrCCrCCK.
KCllCrrCjC9.
KCCllCCjjC99
KCCCllljjC99
KCCCCCCCCCK.
KKKKKKKKKKK.
`
    .trim()
    .split("\n");
const PAD = `
.KtKtKtKtKtKK
KCCCCCCCCCCCK
KCCrrCCCCCCCK
KCrrrrCCCCCCK
KCrrrrCCCCCCK
KCCrrCCCCCCCK
KllClCCCCCCCK
KClllCCCCCCCK
99CCCCCCCCCCK
99CCCCCCCCCCK
KKKKKKKKKKKKK
`
    .trim()
    .split("\n");
const PENCIL_UP = `
.K..
KnK.
KHK.
KHK.
KHK.
KHK.
KHK.
999K
9999
K99K
KRK.
.K..
`
    .trim()
    .split("\n");
const EASEL = `
......KKKK..
......KnmK..
..KK..KnmK..
..KCKKKnmK..
..KCCCKK....
..KCCCCCKK..
..KCCCCCCCKK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KCCCCCCCCK
..KKCCCCCCCK
..nnKKCCCCCK
.KKKnnKKCCCK
.KnmKKnnKKCK
.KnmK.KKnnKK
.KnmK..KKKnn
.KnmK..KnmKK
.KnmK...KnmK
KnmK....KnmK
KnmK....KnmK
KnmK....KnmK
KKKK....KnmK
........KKKK
`
    .trim()
    .split("\n");
const LANDSCAPE = `
i.......
iii.....
iiiii...
iiiiiii.
.iiiiiii
.iiiiiii
...iiiii
.....i.i
L.......
LLLLL...
LLLLLLLL
lLlLLLLL
lllllllL
.lllllll
...lllll
.....lll
.......l
`
    .trim()
    .split("\n");
const SKY_BEGUN = `
i.......
iii.....
iiiii...
iiiiiii.
.i.i.iii
.......i
........
........
L.......
LLLLL...
LLLLLLLL
lLlLLLLL
lllllllL
.lllllll
...lllll
.....lll
.......l
`
    .trim()
    .split("\n");
const PAINTS = `
...........KKK.
..........KjjjK
..........KjjjK
..........KTjK.
.........KnKK..
.......KKnK....
......K99KK....
.....K9999K....
.....K999AK....
.....KAAKK.....
.....KAABK.....
.....KAABK.....
.44KK000K......
4444445K.......
124455K........
.2KKKK.........
`
    .trim()
    .split("\n");
const PAINTS_FURTHER = `
.............KKK.
............KjjjK
............KjjjK
............KTjK.
...........KnKK..
.........KKnK....
........K99KK....
.......K9999K....
......KA999K.....
.....KAAAKK......
.....KAABK.......
.....KAABK.......
.44KK000K........
4444445K.........
124455K..........
.2KKKK...........
`
    .trim()
    .split("\n");
const PALETTE_IN_HAND = `
....KKKKKKKK...
..KKhhhhhhhhKK.
.KhRRhhjjhhhhhK
KhRRRhhjjjhllhK
KhhRRhhhjhhlllK
KhhhhhhhhhhhllK
KhmmhhhKKhhhhK.
KhmmmhK99KhhK..
.KhmhhhKKhhK...
..KKhhhhhhhK...
....KKKKKKK....
`
    .trim()
    .split("\n");
const BRUSH_IN_HAND = `
...........KK
..........KnK
.........KnK.
........KnK..
.....KK99K...
....K9999K...
...KTK999K...
..KTTKKKK....
.KjjK........
.KjK.........
..K..........
`
    .trim()
    .split("\n");
const easelWith = (picture) => stack(12, 29, [{ grid: EASEL, at: [0, 0] }, picture]);
const AT_THE_EASEL = stack(32, 32, [{ grid: bodyWith(NEAR_HANGS), at: [-3, 0] }]);
const HOLDS_AT_THE_EASEL = stack(32, 32, [{ grid: HOLDS, at: [-3, 0] }]);
const SKETCHER = {
    name: "design-sketcher",
    slots: { 1: "L", 2: "l", 3: "L", 4: "L", 5: "l", 6: "R", 7: "K", 8: "d", 9: "a", D: "l" },
    head: headOf("a", "b", "m"),
    hat: {
        toward: { grid: HAT_TOWARD$1, at: [-6, -4] },
        away: { grid: HAT_AWAY$1, at: [0, -4] },
    },
    carries: { grid: THING$1, at: [-10, -5] },
    work: [
        { name: "work1", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "low", at: [6, 15] } },
        { name: "work2", grid: HOLDS, facing: "toward", head: [9, 5], hand: { item: "high", at: [6, 15] } },
        {
            name: "work3",
            grid: HOLDS_AND_REACHES,
            facing: "toward",
            head: [9, 4],
            hand: { item: "pad", at: [3, 15] },
            holds: { grid: PENCIL_UP, at: [26, 8] },
        },
    ],
    scenePoses: [
        {
            name: "paint1",
            grid: AT_THE_EASEL,
            facing: "toward",
            head: [6, 4],
            hand: { item: "begun", at: [20, 0] },
            holds: { grid: PAINTS_FURTHER, at: [15, 4] },
        },
        {
            name: "paint2",
            grid: AT_THE_EASEL,
            facing: "toward",
            head: [6, 4],
            hand: { item: "painted", at: [20, 0] },
            holds: { grid: PAINTS, at: [15, 4] },
        },
        {
            name: "swatch1",
            grid: HOLDS_AT_THE_EASEL,
            facing: "toward",
            head: [6, 5],
            hand: { item: "colours", at: [0, 0] },
            holds: { grid: BRUSH_IN_HAND, at: [9, 12] },
        },
        {
            name: "swatch2",
            grid: HOLDS_AT_THE_EASEL,
            facing: "toward",
            head: [6, 5],
            hand: { item: "colours", at: [0, 0] },
            holds: { grid: BRUSH_IN_HAND.map((row) => row.replaceAll("j", "R")), at: [4, 12] },
        },
    ],
    hand: {
        colours: stack(32, 29, [
            { grid: EASEL, at: [20, 0] },
            { grid: PALETTE_IN_HAND, at: [1, 16] },
        ]),
        painted: easelWith({ grid: LANDSCAPE, at: [3, 3] }),
        begun: easelWith({ grid: SKY_BEGUN, at: [3, 3] }),
        pad: PAD,
        low: stack(17, 11, [
            { grid: PAD, at: [0, 0] },
            { grid: PENCIL_AT_WORK, at: [7, 1] },
        ]),
        high: stack(17, 11, [
            { grid: PAD, at: [0, 0] },
            { grid: PENCIL_AT_WORK, at: [5, -1] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 280],
                ["work2", 260],
                ["work1", 280],
                ["stand", 1000],
                ["work3", 800],
            ],
        },
        {
            name: "paint",
            steps: [
                ["paint1", 420],
                ["paint2", 380],
                ["paint1", 420],
                ["paint2", 380],
            ],
        },
        {
            name: "swatch",
            steps: [
                ["swatch1", 1000],
                ["swatch2", 700],
            ],
        },
    ],
};

const HAT_TOWARD = `
............KKKKK..
..........KKkkkkKK.
........KKkkKKKkkkK
.......KkkKKKKKKKkK
......KkKKKKKKKKKKK
......KKKKKKKKKKKK.
..KKK.KkKKKKKKKKK..
..KRRKKKKKKKK......
..KKHHHKKKKK.......
....KKHHHK.........
......KKHCK........
........KK.........
`
    .trim()
    .split("\n");
const HAT_AWAY = `
......KKKKK......
....KKkkkkKK.....
...KkkKKKkkKK....
..KkKKKKKKKkKK...
..KkKKKKKKKKKK...
..KKKKKKKKKKKK...
..KkKKKKKKKKKKKKK
..KKKKKKKKKKKKKRK
..KKKKKKKKKKHHRKK
..KKKKKKKKHHHKK..
...KKKKKKKKKK....
`
    .trim()
    .split("\n");
const THING = `
...KKKKKK...
...KCCCCK...
...KCttCK...
...KCCCCK...
KKKKttttKKKK
KTKTTTTTTKTK
KKKKKKKKKKKK
.KLLLLLLLLK.
KLCLCLCLCLLK
KLLLLLLLLL99
KLLCLCLCLC99
KllllllllllK
KKKKKKKKKKKK
`
    .trim()
    .split("\n");
const STAND_OF_IT = `
.....KnK...
.....KnK...
.....KnK...
.....KnK...
.....KnK...
.....KnK...
....KKnKK..
....KnnnK..
....KKKKK..
`
    .trim()
    .split("\n");
const MACHINE = `
KKKKttttKKKK
KTKTTTTTTKTK
KKKKKKKKKKKK
.KLLLLLLLLK.
KLCLCLCLCLLK
KLLLLLLLLLLK
KLLCLCLCLCLK
KllllllllllK
KKKKKKKKKKKK
`
    .trim()
    .split("\n");
const SHEET = `
KKKKKK
KCCCCK
KCttCK
KCCCCK
KCttCK
`
    .trim()
    .split("\n");
const HANDS_DOWN_UP = `
...........KKK.
.KKKKKKKKKK999K
444400CCCCC999K
455500TTTTTKKK.
KKKKKKKKK99K...
K44400CCC999K..
K55500TTT99K...
.KKKKKKKKKK....
`
    .trim()
    .split("\n");
const HANDS_UP_DOWN = `
...............
.KKKKKKKKKKKKK.
444400CCCCC999K
455500TTTTT999K
KKKKKKKKKKKKKK.
K44400CCC999K..
K55500TTT999K..
.KKKKKKKKKKK...
`
    .trim()
    .split("\n");
const PULLED_SHEET = `
KKKKKKKK
KCCCCCCK
KCttttCK
KCCCCCCK
KCtttCCK
KCCCCCCK
KCttttCK
KCCCCCCK
KCttCCCK
KCCCCCCK
`
    .trim()
    .split("\n");
const GRIPS = `
.KKK.
K999K
K9999
K999K
KKKK.
`
    .trim()
    .split("\n");
const SHEET_READ = `
KKKKKKKKKK.
KCCCCCCCCK.
KCttttCCCK.
KCCCCCCCCK.
KCttttttCK.
KCCCCCCCCK.
99tttttCC99
99CCCCCCC99
KCttttCCCK.
KCCCCCCCCK.
KKKKKKKKKK.
`
    .trim()
    .split("\n");
const CRUMPLED = `
...KKK..KK..
.KKCCCKKCCK.
KCCCTTCCCCTK
KTCCCCTCCTCK
99CTCCCCC999
999CTTCCT999
99CCCCTCCC99
KCTCCTCCTCK.
.KKCCCKKKK..
...KKK......
`
    .trim()
    .split("\n");
const BALL = `
.KKKK..
KCCTCK.
KCTCCTK
KTCCTCK
.KCTCK.
..KKK..
`
    .trim()
    .split("\n");
const AT_THE_DESK = moved(bodyWith(), -4);
const PULLS = moved(bodyWith(NEAR_HANGS, FAR_LIFTS), -4);
const HOLDS_IT = moved(HOLDS, -4);
const MACHINE_ALONE = stack(12, 18, [
    { grid: MACHINE, at: [0, 0] },
    { grid: STAND_OF_IT, at: [0, 9] },
]);
const machineWith = (sheet, at) => stack(12, 23, [
    { grid: sheet, at: [at, 0] },
    { grid: MACHINE_ALONE, at: [0, 5] },
]);
const WRITER = {
    name: "brief-writer",
    slots: { 1: "R", 2: "k", 3: "C", 4: "C", 5: "T", 0: "K", 6: "t", 7: "K", 8: "d", 9: "n", D: "R" },
    head: headOf("n", "m", "K"),
    hat: {
        toward: { grid: HAT_TOWARD, at: [-6, -4] },
        away: { grid: HAT_AWAY, at: [-2, -4] },
    },
    carries: { grid: THING, at: [-10, -7] },
    work: [
        { name: "work1", grid: AT_THE_DESK, facing: "toward", head: [5, 4], hand: { item: "typed", at: [5, 0] } },
        { name: "work2", grid: AT_THE_DESK, facing: "toward", head: [5, 5], hand: { item: "typedOn", at: [5, 0] } },
    ],
    scenePoses: [
        { name: "proof1", grid: PULLS, facing: "toward", head: [5, 4], hand: { item: "pulled", at: [5, 0] } },
        { name: "proof2", grid: HOLDS_IT, facing: "toward", head: [5, 5], hand: { item: "read", at: [5, 0] } },
        { name: "crumple1", grid: HOLDS_IT, facing: "toward", head: [5, 4], hand: { item: "crumpled", at: [5, 0] } },
        { name: "crumple2", grid: HOLDS_IT, facing: "toward", head: [5, 5], hand: { item: "squeezed", at: [5, 0] } },
    ],
    hand: {
        pulled: stack(27, 32, [
            { grid: machineWith(PULLED_SHEET, 2), at: [15, 5] },
            { grid: GRIPS, at: [14, 7] },
        ]),
        read: stack(27, 32, [
            { grid: MACHINE_ALONE, at: [15, 10] },
            { grid: SHEET_READ, at: [0, 13] },
        ]),
        crumpled: stack(27, 32, [
            { grid: MACHINE_ALONE, at: [15, 10] },
            { grid: BALL, at: [13, 24] },
            { grid: CRUMPLED, at: [0, 13] },
        ]),
        squeezed: stack(27, 32, [
            { grid: MACHINE_ALONE, at: [15, 10] },
            { grid: BALL, at: [13, 24] },
            { grid: BALL, at: [3, 14] },
            { grid: ["999", "999", "99K"], at: [0, 15] },
            { grid: ["999", "999", "K99"], at: [8, 15] },
        ]),
        typed: stack(27, 32, [
            { grid: machineWith(SHEET, 4), at: [15, 5] },
            { grid: HANDS_DOWN_UP, at: [6, 12] },
        ]),
        typedOn: stack(27, 32, [
            { grid: machineWith(SHEET, 3), at: [15, 5] },
            { grid: HANDS_UP_DOWN, at: [6, 12] },
        ]),
    },
    scenes: [
        {
            name: "gesture",
            steps: [
                ["work1", 170],
                ["work2", 170],
                ["work1", 170],
                ["work2", 170],
                ["work1", 170],
                ["work2", 170],
                ["work1", 170],
                ["work2", 170],
                ["stand", 1000],
            ],
        },
        {
            name: "proof",
            steps: [
                ["proof1", 600],
                ["proof2", 1200],
            ],
        },
        {
            name: "crumple",
            steps: [
                ["crumple1", 380],
                ["crumple2", 380],
                ["crumple1", 380],
                ["crumple2", 500],
            ],
        },
    ],
};

/** Every character, in an order that a consumer's sheet may follow. The helper stands for an agent of any other type. */
const CAST = [
    BUILDER,
    CONTROLLER,
    AUDITOR,
    OWNER_STEPS,
    CAPTURER,
    DIRECTOR,
    SKETCHER,
    JUDGE,
    CRITIC,
    SICKO,
    PRODUCER,
    DOCUMENTER,
    REVIEWER,
    APPLIER,
    HELPER,
    RESEARCHER,
    WRITER,
    FINDER,
];

/** The look for an agent's type: its own where the cast has it, the researcher for `Explore`, the helper for the rest. */
function characterOf(type) {
    const name = type === "Explore" ? "researcher" : type;
    return CAST.find((look) => look.name === name) ?? HELPER;
}

const MAX_COLOURS = 32;
const HEX = /^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/;
const STATUS_STRENGTH = 0.34;
function warmStrength(hex) {
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    const isBlueOrPurple = b > r && b >= g;
    return isBlueOrPurple ? 0 : Math.max(r, g, b) - Math.min(r, g, b);
}
/** What is wrong with a palette, a line for each: a 33rd colour, a value that isn't hex, a strong colour that isn't lit. */
function checkPalette(palette) {
    const problems = [];
    const entries = Object.entries(palette);
    if (entries.length > MAX_COLOURS)
        problems.push(`${entries.length} colours, ${MAX_COLOURS} at most`);
    for (const [key, swatch] of entries) {
        for (const time of ["day", "night"]) {
            const hex = swatch[time];
            const at = `${key} (${swatch.name}) by ${time}`;
            if (!HEX.test(hex))
                problems.push(`${at}: "${hex}" is not #rrggbb or #rrggbbaa`);
            else if (!swatch.lit && warmStrength(hex) > STATUS_STRENGTH) {
                problems.push(`${at}: ${hex} is as strong as a status colour`);
            }
        }
    }
    return problems;
}
const isSolid = (palette, key) => {
    const day = key === undefined ? undefined : palette[key]?.day;
    return day !== undefined && day.length === "#rrggbb".length;
};
/** What is wrong with a frame, a line for each: an unknown colour, a row of another length, a pixel that stands alone. */
function checkFrame({ name, grid, alone = [] }, palette) {
    const problems = [];
    const width = grid[0]?.length ?? 0;
    const solidAt = (x, y) => isSolid(palette, grid[y]?.[x]);
    grid.forEach((row, y) => {
        if (row.length !== width)
            problems.push(`${name}: row ${y} is ${row.length} wide, the first row is ${width}`);
        [...row].forEach((key, x) => {
            if (key !== "." && !(key in palette))
                problems.push(`${name}: no colour ${key} at ${x},${y}`);
            if (!solidAt(x, y) || alone.some(([ax, ay]) => ax === x && ay === y))
                return;
            const around = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));
            const hasNeighbour = around.some(([dx, dy]) => (dx !== 0 || dy !== 0) && solidAt(x + dx, y + dy));
            if (!hasNeighbour)
                problems.push(`${name}: a lone pixel at ${x},${y}`);
        });
    });
    return problems;
}
/**
 * What is wrong with one character's frames, a line for each: a pose off the floor row of the first, or one that is over
 * a pixel taller or shorter and isn't `low`. Give it the figure alone (`empty`): a raised hammer makes nobody taller.
 */
function checkCharacter(character, frames, palette) {
    const problems = [];
    const measured = frames.map(({ name, low, grid }) => {
        const rows = grid.flatMap((row, y) => ([...row].some((key) => isSolid(palette, key)) ? [y] : []));
        const floor = rows.at(-1) ?? -1;
        return { name, low, floor, height: floor - (rows[0] ?? 0) + 1 };
    });
    const [first, ...rest] = measured;
    if (!first)
        return problems;
    for (const { name, low, floor, height } of rest) {
        if (floor !== first.floor) {
            problems.push(`${character}: ${name} stands on row ${floor}, ${first.name} on row ${first.floor}`);
        }
        if (!low && Math.abs(height - first.height) > 1) {
            problems.push(`${character}: ${name} is ${height} tall, ${first.name} is ${first.height}`);
        }
    }
    return problems;
}

/**
 * Every colour, once by day and once by night. 32 at most.
 *
 * A strong red, amber or green means a status on the screens that show these people, so everything but a light keeps
 * to muted colours. Two keys may share a day value: `o`, `O` and `e` are a floor and a wall where a lamp shines on them
 * at night.
 */
const PALETTE = {
    K: { name: "ink", day: "#2c2738", night: "#100f19" },
    x: { name: "shadow", day: "#2c273838", night: "#08071266" },
    W: { name: "wall, lit side", day: "#dcd8e2", night: "#45435c" },
    V: { name: "wall, shaded side", day: "#c6c2d2", night: "#37354c" },
    e: { name: "wall, lamplit", day: "#c6c2d2", night: "#75605a" },
    C: { name: "cream", day: "#f3efe8", night: "#8a879e" },
    f: { name: "floor", day: "#d2b496", night: "#4b4254" },
    g: { name: "floor line", day: "#b7977a", night: "#3a3346" },
    p: { name: "floor, from the window", day: "#ecd5b4", night: "#6a6890" },
    o: { name: "floor, lamplit", day: "#d2b496", night: "#876753" },
    O: { name: "floor, edge of the lamplight", day: "#d2b496", night: "#655152" },
    n: { name: "wood, light", day: "#b08763", night: "#6b5350" },
    m: { name: "wood", day: "#8c6749", night: "#4f3e42" },
    d: { name: "wood, dark", day: "#644836", night: "#352b33" },
    r: { name: "plum, light", day: "#b08fa9", night: "#6a5470" },
    R: { name: "plum", day: "#8b6a8a", night: "#4c3c58" },
    i: { name: "indigo, light", day: "#7787b5", night: "#525c88" },
    j: { name: "indigo", day: "#56649a", night: "#3b4470" },
    k: { name: "indigo, dark", day: "#3a4270", night: "#272d4e" },
    a: { name: "skin", day: "#e6bd9b", night: "#b08d7e" },
    b: { name: "skin, shaded", day: "#c5957a", night: "#8a6a66" },
    H: { name: "straw", day: "#f3e8c2", night: "#cbbd97" },
    h: { name: "straw, shaded", day: "#d6c28f", night: "#9a8c72" },
    T: { name: "steel, light", day: "#c3c6d4", night: "#8d90a8" },
    t: { name: "steel", day: "#82869b", night: "#5a5d75" },
    L: { name: "leaf, light", day: "#93a98b", night: "#566a5e" },
    l: { name: "leaf", day: "#647d6c", night: "#3a4b48" },
    Y: { name: "lamp", day: "#efe2c8", night: "#ffdf98", lit: true },
    P: { name: "window, high", day: "#d3e6f0", night: "#93b3ec", lit: true },
    Q: { name: "window, low", day: "#b2d0e2", night: "#6d8bd0", lit: true },
    S: { name: "screen, bright", day: "#8fa6b8", night: "#8ff0ea", lit: true },
    s: { name: "screen", day: "#46506b", night: "#2f8ea6", lit: true },
};

const HAND_UP = `
......K9K9K.
.....K9K9K9K
.....K99999K
.....K99999K
......K999K.
......KAABK.
......KAABK.
......KAABK.
.....K000K..
.....K445K..
.....K445K..
....K4445K..
....K4445K..
...K4445K...
..K4445K....
.44445K.....
.4445K......
.455K.......
.KKK........
`
    .trim()
    .split("\n");
const HAND_UP_TURNED = `
........K9K9
.......K9K9K
.......K9999
......K9999K
.......K99K.
......KAABK.
......KAABK.
......KAABK.
.....K000K..
.....K445K..
.....K445K..
....K4445K..
....K4445K..
...K4445K...
..K4445K....
.44445K.....
.4445K......
.455K.......
.KKK........
`
    .trim()
    .split("\n");
const ARMS_UP = `
.KKK....................KKK.
K999K..................K999K
K999K..................K999K
.KABK..................KBAK.
.KAABK................KBAAK.
..KABK................KBAK..
..KAABK..............KBAAK..
...KABK..............KBAK...
...K00K..............K00K...
...K444K............K445K...
....K444K..........K445K....
....K444K..........K445K....
.....K444K........K445K.....
.....K4444K......K4445K.....
......K4444......4445K......
.......K444......445K.......
........K44......44K........
.........KK......KK.........
`
    .trim()
    .split("\n");
const ARMS_HALF_UP = `
.KKK......................KKK.
K999K....................K999K
K999K....................K999K
.KABK....................KBAK.
.KAABK..................KBAAK.
..KABK..................KBAK..
..K000K................K000K..
...K444K..............K445K...
...K4444K............K4445K...
....K4444K..........K4445K....
.....K44444........44445K.....
......KK444........445KK......
........KKK........KKK........
`
    .trim()
    .split("\n");
const ARMLESS = bodyWith();
const ONE_ARM = bodyWith(NEAR_HANGS);
const SCENE_POSES = [
    { name: "think1", grid: ARMLESS, facing: "toward", head: [9, 4], holds: { grid: HAND_AT_CHIN, at: [9, 13] } },
    { name: "think2", grid: ARMLESS, facing: "up", head: [8, 4], holds: { grid: HAND_AT_CHIN, at: [9, 13] } },
    { name: "ask1", grid: ONE_ARM, facing: "toward", head: [9, 4], holds: { grid: HAND_UP, at: [18, 0] } },
    { name: "ask2", grid: ONE_ARM, facing: "toward", head: [9, 4], holds: { grid: HAND_UP_TURNED, at: [18, 0] } },
    { name: "cheer1", grid: ARMLESS, facing: "toward", head: [9, 4], holds: { grid: ARMS_UP, at: [2, 0] } },
    { name: "cheer2", grid: ARMLESS, facing: "toward", head: [9, 5], holds: { grid: ARMS_HALF_UP, at: [1, 5] } },
];
const SHARED_SCENES = [
    {
        name: "think",
        steps: [
            ["think1", 900],
            ["think2", 900],
        ],
    },
    {
        name: "ask",
        steps: [
            ["ask1", 1000],
            ["ask2", 250],
            ["ask1", 250],
            ["ask2", 250],
        ],
    },
    {
        name: "cheer",
        steps: [
            ["cheer1", 260],
            ["cheer2", 180],
            ["cheer1", 260],
            ["cheer2", 180],
        ],
    },
];

/** Everything a character has to play: its gesture, the scenes of its trade, then `think`, `ask` and `cheer`. */
function repertoireOf({ scenes = [] }) {
    return [...scenes, ...SHARED_SCENES];
}
/**
 * The pictures of a character's scenes, those that everybody has first. The gesture's are not among them: they are at the
 * end of `characterFrames`. A picture may be wider than 32, to the right. The floor point is where it is in the others.
 */
function sceneFrames(look, anchor, options) {
    return characterFrames(SCENE_POSES, { ...look, work: look.scenePoses }, anchor, options);
}

export { BUILDER, CAPTURER, CAST, PALETTE, POSES, STANDS_AT, characterFrames, characterOf, checkCharacter, checkFrame, checkPalette, posesOf, repertoireOf, sceneFrames, stack };
