# Brief 39: One finished room, day and night

**Depends on:** nothing.
**Builder:** Opus. The look is judged by eye and everything after it copies this brief's parts.
**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md).

Filed 2026-12-22. The first of six briefs for the Rooms page. The owner approves this room before anything else is drawn.

## Context

The Rooms page draws each project as an angled pixel-art room where agents walk in and work. The art is the riskiest
part: small figures have to read as people, look like one family and sit well beside a restrained board, and no test can
say whether they do. So this brief makes one room complete, in both themes, and stops.

It also answers the other unknown. Nothing like this has run on the owner's Android phone, so the sample page has a
switch that repeats the room 29 times, the number of rooms the real map starts with.

The game-engine repo is the model for the method, not a dependency. It keeps sprites as text grids with a palette,
bakes them into PNG sheets, and refuses lone pixels and frames that don't share a floor row. Its Citadel game draws 2:1
buildings with a lit night version of each.

## Decisions

All settled. None of them is open.

- **The projection is 2:1.** A floor tile is 32x16 art pixels. A room is 6x6 tiles with two back walls 40 px high, open
  toward the viewer. One wall has a window. A figure is about 28 px tall in a 32x32 frame.
- **The sample room is game-engine's**, with an arcade cabinet as its object. The room holds the shared parts too: floor,
  walls, window, door, rug, shelf, plant, lamp, and the crate that stands in for an object not drawn yet.
- **One figure: brief-builder**, in a hard hat, hammering at the cabinet. Its frames are standing, four walking frames
  toward the viewer and four away (mirrored for the other two directions), two working frames, and asleep.
- **The body is shared.** Head, hat, clothes colours and the thing in the hand are separate layers over one body, so
  brief 41 can make the other characters without drawing new legs.
- **Every colour has a day and a night value.** At most 32 colours, defined in one file. Window panes, the lamp and the
  cabinet's screen are lit at night. No strong red, amber or green in walls, floors or clothes: on this board those
  colours mean a status.
- **Text grids are the source; the PNG sheets are baked from them** by `scripts/bake-rooms.mjs`, plain Node with no new
  dependency. It writes one sheet for day, one for night and a frame table, and the baked files are committed. A test
  fails when the sheets don't match the grids.
- **An agent writes the figure's grids** and sprite-gen's `pixel-draw` draws the small props (up to 48 px), because that
  is how the game-engine's blind trial went. A prop larger than 48 px is written by hand or put together from parts. If
  `pixel-draw` isn't available, write the grid by hand and say so in the outcome.
- **Art scales by whole device pixels**: the size of an art pixel is a whole number of device pixels divided by
  `devicePixelRatio`, updated when the ratio changes. Animation uses `transform` and `opacity` only.
- **The sample is one self-contained HTML page** with the sheets inlined and made-up data: the room, a Day / Night
  switch, the figure walking in, working and walking out, drag and pinch, and a "29 rooms" switch with a figure working
  in 14 of them and a frame counter. It isn't part of the board and isn't linked from it.

## Files you OWN

- `web/src/rooms/art/` (new: `palette.ts`, the grids, the frame table), `web/src/assets/rooms/` (new: the baked sheets)
- `scripts/bake-rooms.mjs` (new) and the test that checks the sheets, `package.json` (a `bake:rooms` script),
  `knip.config.js` if it needs the new entry
- `design/rooms/sample.html` and its build step (new), `design/rooms/shots/` (new)
- `corpus/wiki/rooms.md` (sizes that changed), `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, any page of `web/src/` that exists today, `web/DESIGN.md`, the vendored copies.
- Other repos. Read the game-engine repo's recipes for the method; copy no file from it.

## Steps

1. Write the palette with its day and night values, the bake script and its checks: every frame uses only palette
   colours, a character's frames share one floor row and one height, and no pixel stands alone unless the grid marks it.
2. Draw the room and its parts. Bake, look at it at 1x, 2x and 4x in both themes, and fix what doesn't read.
3. Draw the body and the builder's layers. Check the walk in both directions as a loop, legs first.
4. Draw the arcade cabinet and the hammering frames against it.
5. Build the sample page. Take shots at 1280x800 and 390x844, day and night, room empty and with the builder working.
6. Hand the page to the controller, who publishes it as a private page for the owner, as the estate redesign board was.
7. Move the ticket to Ready for test with these questions for the owner to answer on the phone: does the room look
   right in day and in night, does the builder read as a builder, and does "29 rooms" pan smoothly.

## Acceptance

- [ ] The sample page shows the room in day and night with the builder walking in, working and leaving.
- [ ] `npm run bake:rooms` twice in a row changes no file, and the sheet test passes.
- [ ] Both sheets together are under 12 KB.
- [ ] `npm run check` exits 0 and `bash corpus/lint.sh` passes.
- [ ] The outcome records the owner's verdict and the frame rate the owner read on the phone with "29 rooms" on.

## Owner steps

- Open the private page on the Android phone, try both themes and "29 rooms", and say what to change. The other briefs
  wait for a yes.

## Owner decisions

- Settled 2026-12-22 (owner): angled pixel rooms; day and night follow the board's theme; each agent does its own job
  on the project's object; one finished room is approved before the rest is drawn. Tile sizes, the palette and the
  sample page are the controller's calls.

## Outcome (2026-12-26)

Built in the commit whose subject ends in "(brief 39)", and approved by the owner the same day.

- **The verdict:** the owner had the sample as a private page and took the recommended answers. The room is right by day
  and by night, the builder reads as a builder, and moving the map with 29 rooms is accepted.
- **Not measured:** the owner gave no frame rate from the phone, so the last Acceptance line is met only in its first
  half. Headless Chromium on the laptop read 56 to 60 frames a second. Briefs 40 and 41 look at it again on the page.

- **Drawn:** the room by day and by night with every shared part, the arcade cabinet, and the builder's twelve frames as
  layers over one body. The two sheets are 8,328 bytes together, and a second bake changes no file.
- **pixel-draw** drew the plant and the crate, each from its first run. Everything else was drafted with throwaway
  scripts and is kept as grids: the figure by hand, the room, cabinet, rug, lamp and shelf from their geometry.
- **The window at night** is lit by the moon, not by a lamp, since the room is seen from inside.
- **"One height" has two exceptions**, both in the check: a walking body is one pixel lower on each contact, and the
  sleeping builder sits, which its pose marks as `low`.
- **The palette has no colour left** for brief 41's skin and hair; [rooms.md](../../wiki/rooms.md) says what to do.
- **More than asked:** the page can also send the builder to sleep, so that frame is judged too, and it has zoom buttons
  for whoever can't pinch.
