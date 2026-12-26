# Brief 43: The other agents get their gestures

**Depends on:** brief 42.
**Builder:** Opus, one batch per part.
**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md) and
[rooms-art.md](../../wiki/rooms-art.md).

Filed 2026-12-22. Twelve characters can walk and carry something but do nothing with it yet.

## Context

Brief 41 gave every character its look and the shared walk. The builder hammers and the main session conducts. The owner
asked for activities by "agent job, but specific to the project": the gesture belongs to the agent, and it is done on
the room's own object. So a gesture is drawn once, faces the object's place, and works with every object.

## Decisions

All settled. None of them is open.

- **A gesture is two or three frames** of the shared body with the thing the character carries, plus a small effect where
  one helps. It loops in under two seconds, with a rest between loops so the room isn't busy.
- **It touches the object's edge, never its details**, since the same frames play against 29 objects. The object may
  answer with one effect of its own from brief 44, such as a spark or a turned page.
- **Three batches,** in the order the agents are used. Each is one commit, checked by eye on one sheet in both themes.

  | Batch | Agent | Gesture on the object |
  |---|---|---|
  | 1 | design-director | unrolls the plan and points at the object |
  | 1 | design-sketcher | looks up, then draws it in the pad |
  | 1 | design-judge | looks, then holds up the score card, which is blank |
  | 1 | design-critic | leans in with the magnifying glass |
  | 1 | brief-auditor | walks round it and ticks the clipboard |
  | 2 | owner-steps | reads the long list, which reaches the floor |
  | 2 | screen-capturer | takes a picture, with a flash |
  | 2 | comment-sicko | rubs at it with the eraser and grins |
  | 3 | impeccable-asset-producer | paints a corner of it |
  | 3 | impeccable-documenter | writes it down in the book |
  | 3 | impeccable-finish-reviewer | runs a glove along it, then dusts |
  | 3 | impeccable-manual-edit-applier | makes one small mark with the pen |

- **Nothing drawn states a result.** The score card is blank and no tick or cross stands for a verdict, because the board
  doesn't know one.
- **The flash is soft:** one frame, no brighter than the lamp, at most once in four seconds. WCAG 2.3.1 allows three
  flashes a second at most.

## Files you OWN

- `web/src/rooms/art/`, `web/src/rooms/` (the table from agent to gesture) and tests, `web/src/assets/rooms/`
- `corpus/wiki/rooms.md`, `corpus/wiki/rooms-art.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, the rest of `web/src/`.

## Steps

1. Batch 1. Bake, look at the sheet, then play each gesture against the cabinet and the crate.
2. Batch 2, the same way.
3. Batch 3, the same way.
4. Add a test that every agent in the cast has a gesture, so an agent added later can't be forgotten in silence.

## Acceptance

- [ ] Every agent in the cast has a gesture, and the test proves it.
- [ ] On one sheet, at the map's opening zoom, each gesture reads as that agent's job in both themes.
- [ ] Under reduced motion each character holds its gesture's first frame.
- [ ] The page's chunk with its art stays under 80 KB gzipped.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board deploy` from vps-deploy (the web build only).

## Owner decisions

- Settled 2026-12-22 (owner): activities follow the agent's job, on the project's object. The twelve gestures are the
  controller's picks; the owner may swap any.
