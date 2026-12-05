---
title: Unslop brief-board's UI text and look
created: 2026-12-01
status: promoted (brief 32, [32-unslop-the-ui](../briefs/done/32-unslop-the-ui.md))
---

The findings and the reasons are in [the wiki page](../wiki/ai-tells.md). This todo waits for the owner's go on it
and on its two owner calls. No brief is filed yet. Quoted strings keep the source's apostrophes (all straight).

## The words

### Sign-in and account

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `web/src/messages.ts:50` | `Ward is unreachable right now, so your Ward sign-in has paused. Sign in with your password.` | `Ward isn't answering right now, so your Ward sign-in has paused. Sign in with your password.` | 11 |
| `web/src/AccountPage.tsx:67` | `Ward is linked. You can sign in with it from now on.` | `Ward is linked. You can sign in with it.` | 23 |

### Detail panel, Backlog note

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `web/src/DetailPanel.tsx:154` | `Sync keeps this ticket to its todo. It leaves Backlog when the todo is promoted to a brief.` | `Sync keeps this ticket while its todo is open. It leaves Backlog when the todo is promoted to a brief.` | 27 |
| `web/src/DetailPanel.tsx:158` | `Sync keeps this ticket to its brief in blocked/. It leaves Backlog when the brief goes back to todo/.` | `Sync keeps this ticket while its brief is in blocked/. It leaves Backlog when the brief goes back to todo/.` | 27 |

No test, e2e spec, CLI test or server test asserts any of these four strings.

## The look

No Change rows. The detector found 2 hits (`web/src/Board.tsx:70`, `web/src/NeedsStrip.tsx:107`), and both are parts of
the approved design. All 13 judged findings are Keep; the reasons are on the wiki page.

| File and line | Today | Fix | Rule |
|---|---|---|---|
| none | | | |
