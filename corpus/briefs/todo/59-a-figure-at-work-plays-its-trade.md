# Brief 59: A figure at work plays its trade, asks and cheers

**The sample:** approved by the owner on 2026-12-30 on the design board, as `sprites` 1.1.0 has it, with one change:
the sketcher's "swatch" scene is drawn again as a hand-held palette. That scene comes with `sprites` 1.2.0.

**Depends on:** brief 58, and my-personal-skills task 161 (`sprites` 1.2.0: the three trades of 1.1.0 with the
sketcher's scene as approved, and the other trades). Where this brief says 1.1.0 or task 160, vendor 1.2.0.

**Builder:** Opus: a second sheet, a longer loop for every figure and two new states, with the page's frame rate held.

**Before you start:** run `brief-board guide`, and read [rooms.md](../../wiki/rooms.md),
[rooms-art.md](../../wiki/rooms-art.md) and
[research-rooms-trades-and-ways.md](../../wiki/research-rooms-trades-and-ways.md).

Filed 2026-12-29.

## Context

The owner, 2026-12-29: "each of them should have the stereotypical gestures for their role", and a generic agent
should have "some basic transitions like thinking, working on it's stuff, waitting for something".

Today a figure has one gesture of two or three pictures (`WORK` in `web/src/rooms/poses.ts:56`) and no state at work
but asleep. From 1.1.0 the `sprites` library gives a character a **repertoire**: its scenes by name, each a few
pictures with their times, and three scenes that everybody has: `think`, `ask` and `cheer`. This brief makes the page
play them. It works with however many characters the vendored version has scenes for. A character without any keeps
its one gesture.

## Decisions

All settled. None of them is open.

- **At work a figure plays one long loop** made of its scenes: think, a scene, a rest, the gesture it has today, a
  rest, the next scene, and so on. The loop is put together once for each character from the library's repertoire. It
  is still one animation that the browser plays without the page, as `Cycle` is today.
- **No scene moves for more than two seconds, and a rest of at least one second follows each.** That is the rule of
  brief 43, so a full room isn't busy. The whole loop is between 20 and 40 seconds.
- **Two of a kind don't move in step.** A figure starts its loop at a point taken from its id.
- **Thinking and the scenes are for show.** The board doesn't know what an agent does from minute to minute, and no
  label says it.
- **Asking is a fact.** While the ticket of a figure's run has an open question (`openQuestions` above 0), the figure
  plays `ask`, a raised hand, in place of its loop. Its room's label and its line in the list say so in the board's
  words: "asked a question", after the author. A visit has no questions.
- **A cheer is a fact too.** When the page sees a run end by a move (`ended` is `moved`), its figure plays `cheer`
  once, under one second, and then goes where it goes. A released run, a stale one and a visit that ends get none.
- **Still pictures.** Under reduced motion, while motion is paused and on the furthest zoom, a figure at work holds
  the first picture of its first scene, and one that asks holds the raised hand. Nobody cheers.
- **The scenes are on a second sheet.** `work-day.png` and `work-night.png` hold every picture of a scene. The page
  asks for the one of its theme after its first paint. Until it is there, a figure at work stands, and nothing jumps
  when it arrives. The first sheets keep the 15 pictures everybody has and today's gestures.
- **Limits:** each first sheet under 45 KB as today, each second sheet under 30 KB, and the first load of the page
  under 80 KB gzipped. A test holds all three.
- **Asleep wins over asking, and asking over the loop.**
- **To go live:** the web build, `brief-board deploy`.

## Files you OWN

- `web/src/rooms/poses.ts`, `figures.ts`, `rooms.ts`, `Body.tsx`, `Figures.tsx`, `Walker.tsx`, `RoomLabel.tsx`,
  `RoomsList.tsx` and their tests
- `web/src/rooms/art/sheets.test.ts`, `scripts/bake-rooms.mjs`, `web/src/assets/rooms/`
- `web/vendor/sprites/` (written by the vendor script only, at the version task 160 gives)
- `web/e2e/rooms.spec.ts`, `web/e2e/walks.spec.ts` and their fixtures
- `corpus/wiki/rooms.md`, `corpus/wiki/rooms-art.md`, `corpus/wiki/status.md`, `corpus/log.md`

## Files you must NOT touch

- `server/`, `shared/`, `cli/`, `web/src/rooms/stage.ts`, the rest of `web/src/`.

## What to do

1. Vendor the library at 1.1.0 or later and bake. The first sheets must not change by a byte.
2. Bake the second sheets from the scenes, with their frames in `frames.ts` under names the page can find without the
   art's text.
3. Build a character's loop in a function without a screen: the repertoire in, one `Cycle` out. Test the two-second
   rule, the rests, the length, and that a character without scenes gets today's gesture alone.
4. Load the second sheet after the first paint, and show `stand` until then.
5. Add `asking` to a figure from its ticket's `openQuestions`, and the words to the label and the list.
6. Play the cheer when a run's end by a move is seen, then let `follow` send the figure on. The figure's walk begins
   after the cheer.
7. Measure as brief 41 did: 29 rooms, ten figures at work, headless Chromium at 390x844 with the CPU slowed four
   times. Write the frames a second into the outcome.
8. Update the two wiki pages: what a repertoire is, the two facts, the second sheet and its limit.

## Acceptance

- [ ] On a scratch board a design-sketcher's visit shows the sketcher going through its scenes, and a helper through
      the helper's.
- [ ] `brief-board comment <ticket> --question "..."` on a ticket with an open run raises that figure's hand within
      one poll, and `brief-board answer` lowers it. The label says "asked a question" for exactly that time.
- [ ] A move to Done makes the figure cheer once before it walks. `brief-board release` doesn't.
- [ ] Under reduced motion and while paused nothing moves, and a hand that is up stays up.
- [ ] The page's first load is under 80 KB gzipped and a second sheet under 30 KB.
- [ ] Ten figures at work keep the frame rate that brief 41 measured, within five frames a second.
- [ ] `npm run check` exits 0, the e2e specs pass and `bash corpus/lint.sh` passes.
