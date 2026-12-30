# README images

How each image was made, so the next refresh is a re-run. Re-take an image when the board's look changes.

| File | Shows | How to reach that state | Viewport | Data | Taken |
|---|---|---|---|---|---|
| board.webp | The board: the header, the Needs you queue, the column counts and the three lanes | see "Demo data" below, then sign in | 1360×850 @2x | made-up projects | 2026-12-27 |
| ticket-detail.webp | Detail panel of a blocked ticket beside the board | same, then click the card `recipe-box-03: Offline mode` and scroll the page back to the top | 1360×850 @2x | made-up projects | 2026-12-27 |
| rooms.webp | The Rooms page: the lounge, five projects with their objects and three agents on their way | see "Rooms" below | 1360×850 @2x | project names from the table of objects, made-up briefs and people | 2026-12-30 |
| board-phone.webp | The board on a phone: the Needs you queue and the bottom bar | same, on a phone | iPhone 14 (390×664 @3x) | made-up projects | 2026-12-27 |

## Demo data

The real board lists the owner's actual briefs, so the screenshots use a throwaway board instead. `scripts/seed-demo.ts`
sends no token and gets a 401, so the board is filled through the CLI:

1. `npm ci && npm run build`. In a scratch folder outside the repo, make a random password and token:
   `openssl rand -hex 12 > pw` and `openssl rand -base64 32 > token`. Neither goes in the repo.
2. With `BRIEF_BOARD_DB=<scratch>/demo.sqlite PORT=8807 PUBLIC_ORIGIN=http://127.0.0.1:8807` and
   `BRIEF_BOARD_TOKEN` read from the token file, run `SEED_USERNAME=demo SEED_PASSWORD=<from pw> npm run seed -w @brief-board/server`,
   then `npm start`.
3. Make a projects folder with three made-up projects (`recipe-box`, `garden-planner`, `photo-archive`). Each holds
   four or five `corpus/briefs/todo/NN-slug.md` files with a `# Task NN: Title` line and a `## Context` paragraph, and
   one or two `corpus/todos/<slug>.md` files with a `# Title` line, which become Backlog tickets.
4. With `BRIEF_BOARD_URL=http://127.0.0.1:8807`, the same token, `BRIEF_BOARD_PROJECTS_DIR=<that folder>` and `HOME` set
   to the scratch folder (so the CLI reads no real `~/.config/brief-board/env`), run `node cli/dist/index.js sync`.
5. Move tickets with `node cli/dist/index.js`, setting `BRIEF_BOARD_AUTHOR` to `builder-a` or `builder-b`:
   - `recipe-box-01`: `start`, then `move ready_for_test -m "Try a photo of a page with two columns."`.
   - `recipe-box-03`: `start`, then `move blocked -m "Needs a decision: cache images too, or text only?"`, then
     `tag offline`.
   - `garden-planner-01`: `start`, `move ready_for_test -m …`, `move ready_for_deploy -m "Deploy the web part only."`,
     then `tag ui`. Both moves are refused without a message.
   - `photo-archive-01`: through to `done`.
   - `garden-planner-02`: `start --question "Which region's frost dates: one fixed place, or asked on first use?"`.
   - `photo-archive-02`: `start`, then `tag import`.

### Rooms

A board of its own, set up the same way. Its five projects have names from the table of objects
(`web/src/rooms/art/objects.ts`), because a made-up name shows the crate: `churchix`, `lantern`, `orangery`, `trips` and
`wicket`, with one to three made-up briefs each. `churchix-01` goes to `ready_for_test`, `wicket-01` to `done`, and `helga`
has a run on `orangery-02`. Open Rooms, click "Show on map: the lounge", then start three tickets with the CLI: `builder-a`
in `orangery`, `controller` in `trips`, `builder-b` in `lantern`. Within ten seconds they get up. Zoom out twice, a second
apart, and take the page three seconds later, when the three are out in the open.

## Capture method

A Playwright script outside the repo with the preinstalled Chromium, the `Europe/Bucharest` time zone and `en-US`. It
set `brief-board.theme` to `light` in `localStorage` before loading, signed in as `demo` on the login page, waited for
`document.fonts.ready`, moved the pointer to the corner, and took the viewport. It set `scrollbar-width: none` on `html`,
because the page keeps 15 px for a scrollbar and a headless browser leaves them empty at the right edge. The phone shot
used `devices["iPhone 14"]` without `defaultBrowserType`.

Each PNG became WebP with `ffmpeg -i shot.png -c:v libwebp -quality 82 shot.webp`, but for `rooms.webp`, which is lossless
(`-lossless 1`): its art has hard edges. Afterwards stop the server and delete
the scratch folder.

For comparing the board with a design, `web/e2e/shots.spec.ts` writes every screen at 1280 and 390 px in both themes
from a stubbed API when `SHOTS_DIR` is set.
