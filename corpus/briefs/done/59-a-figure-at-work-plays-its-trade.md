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

## Outcome (2026-12-30)

Built in the commit whose subject ends in "(brief 59)", with `sprites` 1.2.0. A figure at work goes through the scenes of its
trade in one loop of 22 seconds, holds a hand up while its ticket has an open question, and cheers once before it walks when its
run ends by a move. How it works: [rooms.md](../../wiki/rooms.md), "At work"; the sheets:
[rooms-art.md](../../wiki/rooms-art.md).

- **Watched for real** on a scratch board with made-up projects, by day and by night, with a recorder on every picture. The
  sketcher's visit played think, paint, gesture, swatch, gesture, and the helper think, tap, gesture, scratch, gesture, over
  and over for a minute. A question asked with the CLI had the hand up and "asked a question" on the label and in the list 7.8 s later, and
  both were gone 7 s after the answer. A move to Done and one to Ready for test each gave one cheer of 0.9 s and then the walk; a
  release and a visit that ended gave none. Paused, no animation ran and the hand stayed up.
- **The command in the acceptance needs a message too:** `brief-board comment <ticket> -m "..." --question "..."`.
- **Frame rate**, 29 rooms and ten figures at work, 390x844, CPU slowed four times, headless Chromium, the commit before and this
  one one after the other on the same machine, six times each: 60.8 to 62.5 before, 61.8 to 62.6 now, at the opening zoom, one
  step out and the furthest. Other programs ran beside it, so the frames of ten who walk (39 to 59) and of a dragged map (42 to 62)
  say little. The page's own work, counted without them, is the same: ten at work take 22 ms of 8 s before and 25 now, ten who
  walk 0.57 s and 0.58.
- **Weight:** the first sheets are the same to the byte, 39.4 KB. The second ones are 18.2 KB. The page's script is 33.7 KB
  gzipped, 2.4 more, so 73.1 KB come first.
- **Who is on the sheets.** The library has three characters more than the lounge has desks. The bake takes who has a desk, and
  the helper (`looks.ts`), so brief 61 adds a desk and bakes. Tried in a copy with all 18: 77.7 KB come first, and the
  researcher's wide pictures stand right on both sides.
- **The second sheet has `stand` and the gesture too,** beside the scenes. With them one strip plays the whole loop; two strips
  would be two animations for each figure.
- **`WORK` is gone from `poses.ts`.** The library's `gesture` has the same times for all 15, compared before it went.
- **A rest follows the thought as well,** because the rule says so of every scene. **A picture held for a second counts as a
  rest,** so the helper's slow gesture is played whole. The controller's gesture moves for 2.1 seconds and loses its last swing.
- **The first picture "of its first scene"** is the first one of its trade, not the thought that the loop begins with: a still
  picture has to show the job.
- **A cheer holds back the whole answer** for 0.9 s, so others who start or end in the same answer walk that much later. A figure
  whose run had gone stale and then ended by a move wakes up and cheers.
- **Files beyond the list:** `web/src/rooms/art/looks.ts`, `cheers.ts` and `useLateSheet.ts` are new; `places.test.ts` compares
  the desks with `LOOKS`; one word in `web/DESIGN.md`.
- **Not checked here:** the page on a phone, and with a real graphics card.
- **To go live:** the web-only deploy, `brief-board deploy`, then open Rooms on the phone.
