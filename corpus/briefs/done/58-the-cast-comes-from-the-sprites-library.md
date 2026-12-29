# Brief 58: The cast comes from the sprites library

**Depends on:** my-personal-skills task 159 (the `sprites` library, 1.0.0), built and pushed.

**Builder:** Opus: files move out of the repo, and the two sheets must come out the same to the byte.

**Before you start:** run `brief-board guide`, and read [rooms-art.md](../../wiki/rooms-art.md) and the library's
`docs/vendoring.md`.

Filed 2026-12-29.

## Context

The owner wants the characters of the Rooms page in a shared library, so the session-panel mod and Oriel can use the
same ones (2026-12-29). Task 159 in my-personal-skills makes that library, `sprites`, from this repo's own files: the
shared body, the looks of the cast, the function that lays a look over the body, the palette and the bake's checks.
This brief makes the board use the copy and deletes its own. Nothing on the page changes. The research is in
my-personal-skills, `corpus/wiki/sprites-library-2026-12.md`.

## Decisions

All settled. None of them is open.

- **The copy is vendored like the theme.** `npm run vendor -- sprites brief-board/web` in the libraries checkout
  writes `web/vendor/sprites/`. Nobody edits it here.
- **What leaves `web/src/rooms/art/`:** `body.ts`, `builder.ts`, `heads.ts`, `looking.ts`, `seated.ts`, `walk.ts`,
  `working.ts`, `cast/`, `palette.ts`, `checks.ts` with its test, the people's half of `compose.ts` (`stack`, `dress`,
  `characterFrames`, `posesOf`) with its test, and from `types.ts` whatever the library exports.
- **What stays:** the rooms. `shell.ts`, `room.ts`, `lounge.ts`, `openings.ts`, `furniture.ts`, `props.ts`,
  `objects.ts` and `objects/`, `places.ts`, `allFrames` (it knows shells), `frames.ts`, the two sheets and
  `sheets.test.ts`. `types.ts` keeps `Drawing` and what else only the rooms need, and takes the rest from the copy.
- **The bake stays here.** `scripts/bake-rooms.mjs` reads the people from `web/vendor/sprites/` and the rooms from
  `web/src/rooms/art/`, and writes the same two sheets and `frames.ts`. It uses the library's checks.
- **The proof is the sheets.** `day.png`, `night.png` and `frames.ts` are the same files after the bake as before it,
  byte for byte. If a byte differs, the library is wrong or the move is, and the brief stops there.
- **The page's script may not grow.** The page reads `places.ts` and `frames.ts`, which hold no grid, so that the art's
  text stays out of the bundle. No file under `web/src/` but the art and its tests may import the copy's grids.
  `poses.ts` may import the copy's types and its timing tables once those exist (brief 59), not before.
- **To go live:** nothing. The built page is the same.

## Files you OWN

- `web/vendor/sprites/` (written by the vendor script only)
- `web/src/rooms/art/` and its tests, `scripts/bake-rooms.mjs`, `scripts/art-imports.mjs`
- `eslint.config.js`, `knip.config.js`, `.prettierignore` and the typecheck's settings, only as far as the new vendored
  folder needs the lines that `web/vendor/theme/` already has
- `corpus/wiki/rooms-art.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, the rest of `web/src/`, `web/vendor/theme/`, `web/vendor/ward/`.
- The libraries checkout: a fault in the library goes back to its own corpus as a finding, not as an edit from here.

## What to do

1. Note the sha256 of `web/src/assets/rooms/day.png`, `night.png` and of `web/src/rooms/art/frames.ts`.
2. Vendor `sprites` 1.0.0 and commit nothing yet. Read its README: the names it exports are the ones to import.
3. Point the files that stay at the copy, then delete the files that left. `git grep` for each deleted name.
4. Change the bake to read both places, and run `npm run bake:rooms`.
5. Compare the three sha256 with step 1.
6. Build the page and compare the size of the Rooms chunk with the 31.3 KB of brief 43's outcome.
7. Rewrite the first section of [rooms-art.md](../../wiki/rooms-art.md): which grids are the library's and which are
   the board's, and that a new look or pose is drawn in the library and vendored. Keep "How to add an object" as it
   is. Add the log entry and the status line.

## Acceptance

- [x] `day.png`, `night.png` and `frames.ts` have the sha256 they had before.
- [x] `web/src/rooms/art/` holds no body, head, walk, look or palette of its own, and `git grep` finds no import of a
      deleted file.
- [x] The Rooms chunk is no larger than before, within 0.2 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Outcome (2026-12-29)

Built in the commit whose subject ends in "(brief 58)", with `sprites` 1.0.0. `day.png`, `night.png` and `frames.ts` have
the same sha256 after the bake as before it:

| File | sha256 |
|---|---|
| `day.png` | `7d912c0b1e5c693336124df78170637b7f8a93c5679b1b914d3f138a2b8b5af2` |
| `night.png` | `c75721fadb9a33961ff41e094bcceb2d6bf51fcd80a66208b3fc56f4c5711593` |
| `frames.ts` | `9c8ca7aa53d9d42f82b05ee280097c9e240bd27ae52576fab00f412c709ae1df` |

- **What left `art/`:** `body.ts`, `builder.ts`, `heads.ts`, `looking.ts`, `seated.ts`, `walk.ts`, `working.ts`,
  `palette.ts`, `checks.ts` and its test, `compose.test.ts`, and `cast/` with its 14 looks, its index and its test. The
  three tests are in the library, with the same cases. `compose.ts` holds `allFrames` alone, and `types.ts` holds
  `Drawing` and passes on `Frame`, `Placement` and `Point`, so no file of the page had to change.
- **Two files beyond the lists** took their names from files that left: `scripts/build-rooms-sample.mjs` and
  `web/src/rooms/poses.test.ts`. Only their imports changed. The sample page that the script writes is the same to the
  byte as before the move.
- **No line for the new folder** in the lint, knip, Prettier or typecheck settings: the ones for `web/vendor/theme/` name
  all of `web/vendor/`. `scripts/art-imports.mjs` stays as it was, because the copy is plain JavaScript.
- **The page.** The Rooms chunk is 31.29 KB gzipped, and the stylesheet is the same file as in the build before. No grid is
  in either script.
- **Not run in this step:** the full `npm run check` and the e2e specs. The fast check, the 359 tests under
  `web/src/rooms`, knip, dependency-cruiser and the corpus lint passed.
