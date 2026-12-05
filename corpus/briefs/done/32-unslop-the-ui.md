# Brief 32: Unslop brief-board's UI text

**Depends on:** brief 30 (the research).
**Builder:** Sonnet. Four strings in three web files.
**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

Promoted 2026-12-05 from [the todo](../../todos/unslop-the-ui.md); the research is [ai-tells.md](../../wiki/ai-tells.md).

## Decisions

All settled. None of them is open.

- **The four Change rows**, as the todo words them: `web/src/messages.ts:50` says Ward "isn't answering right now";
  `web/src/AccountPage.tsx:67` drops "from now on"; the two Backlog notes in `web/src/DetailPanel.tsx` say "while its
  todo is open" and "while its brief is in blocked/".
- **Owner call 1, "carry the tag": keep.** Drawn and approved; the two tests stay.
- **Owner call 2, "Showing what it said at": keep.** It is the board's text.
- Apostrophes stay straight: the source holds no curly one, and the research did not flag it here.

## Files you OWN

- `web/src/messages.ts`, `web/src/AccountPage.tsx`, `web/src/DetailPanel.tsx`.
- Corpus: [ai-tells.md](../../wiki/ai-tells.md), [status.md](../../wiki/status.md), [log.md](../../log.md), the todo.

## Acceptance

- [ ] The four strings read as above, and nothing else in the UI changes.
- [ ] `npm run check` exits 0; `npm run test:e2e` passes; `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from vps-deploy (web only, nothing restarts).

## Owner decisions

- Answered 2026-12-05 (owner): "also approved the unslop thing", with the work style "Always pick recommended". Both
  owner calls are kept, as the research recommended.

## Outcome (2026-12-05)

Built as briefed. Prettier wrapped the longer blocked/ note onto a second source line; it renders as one sentence. No
test asserted any of the four strings.

**Ticket:** none moved; the board was not reachable from this session.
**Commits:** `51355d6` (web) and this commit (corpus).
**Checks run:** `npm run check` (exit 0); `npm run test:e2e` with the session's Chromium, 139 passed and 66 skipped
(the screenshot cases, which need `SHOTS_DIR`); `bash corpus/lint.sh`.
**Checks skipped:** none.
**Owner steps:** `node cli.ts brief-board deploy` from vps-deploy.
