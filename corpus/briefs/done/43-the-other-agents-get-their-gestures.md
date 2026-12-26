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

## Outcome (2026-12-26)

Built in the commits whose subjects end in "(brief 43, batch 1)", "(brief 43, batch 2)", "(brief 43, batch 3)" and
"(brief 43)". Every agent does its own job at a project's object, and nobody only stands there any more.

- **The gestures** are the table's, each two or three pictures: the director opens the plan and points; the sketcher draws,
  then measures with the pencil at arm's length; the judge holds up a blank card after a look with a hand on the chin; the
  critic leans in, and a big eye looks through the glass; the auditor goes down the clipboard; owner-steps pulls the list up;
  the capturer takes a picture; the sicko rubs and grins; the producer paints; the documenter writes; the reviewer runs a
  glove along the object and dusts; the applier makes one mark.
- **One gesture is smaller than the table says.** The auditor takes a step to the side and back; it doesn't walk round the
  object, because a figure keeps its place and the other three are taken by others.
- **Motion.** Each moves for less than two seconds and then rests, and holds its first picture under reduced motion and while
  motion is paused. The flash is one picture of 130 ms every 4.5 s, in the lamp's colour. The controller's conducting, from
  brief 41, takes 2.1 s and was left.
- **Against the objects.** The tests of the objects find the gestures' pictures by name, and hold them against all 29 objects
  at all four places. They now also keep a head that leans over from going behind an object. No object and no place moved.
- **Correction from brief 44.** The plant at (3.4, 0.62) covered whoever worked at the fourth place, in seven rooms; it stands
  at the front of the floor now, at (2.6, 5.4). The new test found a second one: the plant at (0.55, 3.7) covered the edge of
  what somebody held at the third place, in nine rooms, and moved two pixels to the left. The cabinet's room has another plant
  and is unchanged.
- **Two things in the hand changed.** The judge's card had a mark that read as an 8 and is blank. The reviewer's duster was a
  round ball that looked like a sweet when it was held up, and is a fan of feathers.
- **Weight.** The page's chunk is 31.3 KB gzipped and each sheet 39.4 KB, 71 KB together. The limits stay as they were.
- **Tests:** 5 new unit cases, one in place of the test that the others only stand, and 2 in the browser. Each new
  rule was broken once and a test failed.
- **To go live:** the page itself still waits for the board's full deploy, because of brief 42. After that one, `deploy`
  under Owner steps is enough for a change of the art.
