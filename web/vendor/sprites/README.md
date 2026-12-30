# sprites 1.2.0 (vendored)

This directory is a built copy of sprites, from the libraries repository. It is generated: do not edit these
files. To upgrade, vendor a newer build over this one, then follow the upgrade notes.

- **Version:** 1.2.0
- **Source:** the `libraries` repository, folder `packages/sprites/`
- **Upgrade notes:** `packages/sprites/CHANGELOG.md` in the same repository
- **Vendored with:** `npm run vendor -- sprites brief-board/web` in the libraries repository

| File | What it is |
|---|---|
| `sprites.js` | Runs anywhere (a browser, Node, a Claude Code mod) and imports nothing: the people as grids, their scenes, the palette, the functions that make a frame, and the checks |
| `sprites.d.ts` | Its types |
| `LICENSE` | MIT |

Import the bundles by relative path. Nothing here needs installing.
