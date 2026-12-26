# Brief 44: Each project gets its own object

**Depends on:** brief 41. It doesn't need 42 or 43.
**Builder:** Sonnet, one batch per part.
**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md) and
[rooms-art.md](../../wiki/rooms-art.md).

Filed 2026-12-22. Until this, every room but game-engine's holds a crate.

## Context

The object is what makes a room that project's room, and what every agent's gesture is done to. Brief 39 drew the
arcade cabinet and the crate. On 2026-12-22 the active sprint had tickets in 29 projects, so 28 objects are left.

## Decisions

All settled. None of them is open.

- **An object** stands on 2x2 tiles at most and is up to 48 px high, or is put together from two drawings. It has a day
  and a night look, and may have one two-frame effect that plays while someone works on it.
- **It shows what the project is for**, and carries no brand, logo or text.
- **Four batches of seven,** ordered by tickets in the active sprint on 2026-12-22. Each is one commit.

  | Batch | Project | Object |
  |---|---|---|
  | 1 | prism-rust | a glass prism on a stand, with a beam of light |
  | 1 | imbatranimOS | an old desktop computer with a deep screen |
  | 1 | oriel | a bay window with a terminal on its sill |
  | 1 | Readarr | a trolley of books |
  | 1 | atrium | a reading chair beside a gramophone |
  | 1 | vps-deploy | a server rack |
  | 1 | my-personal-skills | a pegboard of tools |
  | 2 | newspapper | a printing press |
  | 2 | orangery | an orange tree in a tub, with a watering can |
  | 2 | satchel | a writing desk with a leather satchel and letters |
  | 2 | presentation-sites | a shop window with an awning |
  | 2 | shelfmark | a card-index cabinet |
  | 2 | gatehouse | a stone arch with its gate up |
  | 2 | almanac | a big calendar on an easel |
  | 3 | wzd_auth | a vault door in its frame |
  | 3 | wicket | a ticket counter with a number display |
  | 3 | just-a-bot | a jukebox |
  | 3 | comercial-website | a market stall |
  | 3 | 3D-sandbox | a model house under a lamp |
  | 3 | scoala-ramna-theme | a school blackboard |
  | 3 | master-thesis-research | a small lunar rover |
  | 4 | lantern | a film projector |
  | 4 | imbatranim-apps | a vending machine |
  | 4 | gazette | a flip chart with bars |
  | 4 | educational-platform | a lectern |
  | 4 | brief-board | a cork board with cards |
  | 4 | trips | a globe on two suitcases |
  | 4 | churchix | a bell in a wooden frame |

- **A project without an object keeps the crate.** A new project needs one line in the table and one drawing, and nothing
  fails until then.
- **The number display and the cards show no real number or word**, so nobody reads them as data.

## Files you OWN

- `web/src/rooms/art/`, `web/src/rooms/` (the table from project to object) and tests, `web/src/assets/rooms/`
- `corpus/wiki/rooms-art.md` (how to add an object), `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, the rest of `web/src/`.

## Steps

1. For each batch: draw, bake, and look at all seven on one sheet in both themes and in their rooms with the builder at
   work. Fix what you can't name at the opening zoom.
2. After batch 1, compare the seven with the arcade cabinet: same outline, same light from the same side, same size of
   detail. Carry any correction into the later batches.
3. Write "How to add an object" in `rooms-art.md`: the grid, the palette rule, the bake command and the table line.

## Acceptance

- [ ] Each of the 28 projects shows its object, and a project that isn't in the table shows the crate.
- [ ] Every gesture that exists stands clear of every object: no figure hides behind one or floats in it.
- [ ] The page's chunk with its art stays under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from vps-deploy (the web build only), after any batch.

## Owner decisions

- Settled 2026-12-22 (owner): each project room gets an object of its own, added over time. The 28 objects are the
  controller's picks; the owner may swap any.

## Part 1, built 2026-12-26

Batches 1 and 2 are drawn, baked and in the table: 14 of the 28. Every other project shows the crate. Step 2, the look
beside the cabinet, is done, and step 3's "How to add an object" is in [rooms-art.md](../../wiki/rooms-art.md).

- **Where things live.** `web/src/rooms/art/objects.ts` is the table from project to object, `web/src/rooms/art/objects/` holds one file each, the
  cabinet too. The bake names the pictures `object/<project>` and `busy/<project>`, the second look of a moving part.
- **The places stayed.** An object may be 2x2 tiles, but the two figures behind it leave about 36 pixels between them. All 14
  fit there, so nobody's place moved, and the cabinet's and the crate's rooms are as they were. `objects.test.ts` checks
  each object in the table against every figure at every place.
- **What moves:** the prism's colours, the old computer's screen, the terminal, the gramophone's record, the rack's
  lights, the press, the orange tree's leaves, the gate's torches and the calendar's page. `Busy` in `Figures.tsx` plays it.
- **Weight.** The page's chunk is 30.5 KB gzipped and each sheet 30.6 KB. The sheets' limit in `sheets.test.ts` went from
  30 to 45 KB, which with the chunk stays under the 80 KB of the Acceptance.
- **Left for part 2:** batches 3 and 4, a new `docs/images/rooms.webp`, the summary of `rooms.md` that says the objects
  are not built, `status.md`, and the closeout. When lantern's object gets a part that moves, the test "Pause motion stops
  everything" in `walks.spec.ts` counts one animation more after "Resume motion".

## Outcome (2026-12-26)

Part 2 is built in the commits whose subjects end in "(brief 44, batch 3)", "(brief 44, batch 4)" and "(brief 44)". All 28
projects have their object, and a project that isn't in the table shows the crate.

- **Batch 3:** a vault door, a ticket counter, a jukebox, a market stall, a model house under a lamp, a blackboard and a
  lunar rover. **Batch 4:** a film projector, a vending machine, a flip chart, a lectern, a cork board, a globe on two
  suitcases and a bell. All 14 fit between the two figures behind, so no place of a figure moved.
- **What moves:** the vault's wheel, the counter's display, the jukebox's lights and the rover's wheels; the projector's
  reels, a can that falls in the vending machine, the chart's bars, a page of the lectern's book, a card on the cork board,
  the globe, and the bell's clapper. The stall, the model house and the blackboard lie still.
- **Marks that say nothing:** the display shows three square blocks, the cards are blank, the bars have no scale, and the
  blackboard has a child's drawing of a house, a tree and the sun. Its first drawing was a circle and a triangle in outline,
  and the slanted board turned the triangle into something like "1C".
- **Pairs that could be mixed up** were drawn with different outlines and looked at side by side, by day and by night. The
  rules that came out of it are in [rooms-art.md](../../wiki/rooms-art.md), "How to add an object".
- **Corrections to part 1.** Two of the plant's four places were behind the object, (0.6, 0.6) and (0.55, 1.55), and both
  moved: under the window and by the door. `objects.test.ts` holds every object and the crate against all four. The calendar's
  page is as light at night as the letters on satchel's desk, and by day it looks as before. The cabinet's room is unchanged.
- **Weight.** The page's chunk is 30.9 KB gzipped and each sheet 36.8 KB, 68 KB together.
- **Tests:** 97 new unit cases (374 for the rooms). The 14 that ask for an object and the 15 that hold the plant away from
  part 1's objects failed first, and each rule was broken once. "Pause motion stops everything" in `walks.spec.ts` counts 15
  animations after "Resume motion" instead of 14, because the projector's reels turn while somebody works in lantern's room.
- **Left as it was:** a plant at (3.4, 0.62) covers part of whoever works on the fourth place, in seven rooms.
- **To go live:** the page itself still waits for the board's full deploy, because of brief 42. After that one, `deploy`
  under Owner steps is enough for a change of the art.
