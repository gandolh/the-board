# Brief 31: The theme store comes from the vendored theme library

**Depends on:** my-personal-skills task 59 (the `theme` library in the `libraries` repository, and Wicket's switch to
it).
**Builder:** Sonnet.
**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Filed 2026-12-04 by my-personal-skills task 59.

## Context

The Light / Dark / System store and its boot script were copied into 16 web apps from the base-ui skill's theme
reference. The `libraries` repository now holds them as one library, `theme` 1.0.0 (its README there is the
contract): `createThemeStore(options)` with `getTheme`, `setTheme`, `subscribe`, `useTheme` and
`useResolvedTheme`, the ES5 boot script `themeBootScript(options)`, and `themeBoot(options)`, a Vite plugin that puts
that script in the page's `<head>`. Wicket switched first, with its unit test and theme e2e spec passing unchanged.

brief-board's row in task 59's survey:

| Store file | Key today | Extra |
|---|---|---|
| `web/src/lib/theme.ts` | `brief-board.theme`, bare-key carry-over | none |

## Decisions

All settled. None of them is open.

- **The copy:** `npm run vendor -- theme brief-board/web`, run from the libraries checkout, writes
  `web/vendor/theme/`. Never edit it; a newer version is vendored over it.
- **The options:** `{ app: "brief-board", carryOverBareKey: true }`, the same in the store and the plugin. No
  `themeColor`: brief-board's store never moved the theme-color meta.
- **`web/src/lib/theme.ts`** becomes:
  `export const { getTheme, setTheme, useTheme } = createThemeStore({ app: "brief-board", carryOverBareKey: true })`
  from `../../vendor/theme/theme.js`, plus `export type { Theme }` from the same file. `ThemeSwitch.tsx` keeps its
  imports. `THEME_KEY` goes; the tests use the literal `"brief-board.theme"`.
- **`web/vite.config.ts`** adds `themeBoot({ app: "brief-board", carryOverBareKey: true })` from
  `./vendor/theme/theme-vite.js` to its plugins. **`web/index.html`** loses its inline script.
- **`web/src/lib/theme.test.ts`:** the store tests keep stubbing `window`, `document` and `localStorage` and
  re-importing the module; the library reads those as globals and skips `matchMedia` where it is missing. The
  "boot script in index.html" cases take the script from `themeBootScript({ app: "brief-board", carryOverBareKey:
  true })` (from the vendored `theme.js`) instead of reading `index.html`, and keep their expectations; the "is
  there" case becomes a check that `web/index.html` holds no inline script.
- Nothing else changes: the same key, the same switch and labels, light on a first visit.

## Files you OWN

- `web/vendor/theme/` (generated), `web/src/lib/theme.ts`, `web/src/lib/theme.test.ts`, `web/index.html`,
  `web/vite.config.ts`
- `corpus/wiki/status.md`, `corpus/log.md`, and the wiki page that says where the boot script lives, if one does

## Files you must NOT touch

- `web/src/ThemeSwitch.tsx` and every other source file, the vendored copies, other repos.

## Steps

1. Vendor the library, switch `theme.ts`, `vite.config.ts` and `index.html` as decided.
2. Move the boot-script tests to `themeBootScript`, and drop `THEME_KEY` from the imports.
3. Build the web client and check that `web/dist/index.html` carries the boot script inside `<head>`.

## Acceptance

- [ ] `npm run check` exits 0.
- [ ] The theme test in `web/e2e/floor.spec.ts` ("the board is light on a first visit, and the switch moves it to
      dark and system and keeps it") passes unchanged, run the way the repo runs its e2e specs.
- [ ] `web/index.html` has no inline script, and the built page has the boot script in `<head>`.
- [ ] `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from the vps-deploy checkout (the web build only).

## Owner decisions

- Asked 2026-12-02 (owner): shared code gathered as libraries in one repository and vendored as compiled copies.
  The theme library, its options and the five follow-up switches are task 54's and task 59's calls.

## Outcome

Built 2026-12-05. `web/vendor/theme/` holds theme 1.0.0; `web/src/lib/theme.ts` is
`createThemeStore({ app: "brief-board", carryOverBareKey: true })` from it, with `export type { Theme }`;
`web/vite.config.ts` adds `themeBoot` with the same options, and `web/index.html` has no inline script. The tests
build the boot script with `themeBootScript` and keep their expectations; the "is there" case now checks that
`web/index.html` holds no inline script (a `<script>` without `src`). `THEME_KEY` is gone, the tests use the literal.
`ThemeSwitch.tsx` is unchanged. `wiki/board-ui.md` says where the store and the boot script come from now.

- **Commits:** 5a21e46 (the code), then the closeout commit.
- **Checks run:** `npm run check` exit 0 (theme tests 12 of 12); the e2e theme test in `web/e2e/floor.spec.ts`
  passed unchanged with `npx playwright test` in `web/`; `npm run build -w @brief-board/web`, and the built
  `web/dist/index.html` has the boot script inside `<head>`; `bash corpus/lint.sh` passed.
- **Checks skipped:** `brief-board` calls (not reachable from this session). Node here is 22, the repo asks for 24
  (`npm ci` warned; every check passed).
- **Deviations:** the `libraries` repository is local to the owner's machine and was not reachable, so the copy was
  not written by `npm run vendor -- theme brief-board/web`. It is wicket's vendored theme 1.0.0 (wicket's
  `web/vendor/theme/`, written by that script on 2026-12-04), byte for byte, with the README's "Vendored with" line
  naming `brief-board/web`, the one line the script writes per consumer.
- **Owner steps:** from the libraries checkout, `npm run vendor -- theme brief-board/web` (it refuses a folder holding
  other files, so move `web/vendor/theme/` aside first), then `git diff --stat web/vendor/theme` here should be
  empty. Then `node cli.ts brief-board deploy` from the vps-deploy checkout (the web build only).
