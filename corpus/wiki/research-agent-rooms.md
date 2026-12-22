---
summary: Research of 2026-12-22 behind the Rooms page (rooms.md) - should the specialised agents be drawn as characters in rooms? Measured from 1,232 subagent dispatches and 898 runs since 2026-11-05 - brief-builder is 536 of them, the other library agents 42 together, five never ran; a run is open 17% of the time between 9:00 and midnight; the same agent type works in two or more projects in 58% of the busy minutes. The pixel-office projects that exist (Pixel Agents, Cubicle, Star-Office-UI), their states, their trap (dead agents that look busy) and how thin the evidence of use is. Four ways the board could learn an agent's type, what hooks carry and what they lose. Art sources with their licences, drawing times, the pixel scaling and animation cost tests, and the size of each pan or 3D library.
updated: 2026-12-22
---

# Agents as characters in rooms, researched 2026-12-22

The owner saw a streamer's page that draws AI agents as pixel-art people in office rooms, and asked for one in
brief-board. Three researchers and the controller read the field, the board's own data and the art options. The design
that came out is [rooms.md](rooms.md).

## Who really works

Subagents started since 2026-11-05, counted from Claude Code's own records on the owner's machine:

| Agent | Started |
|---|---|
| brief-builder | 536 |
| design-critic, design-sketcher, design-judge, design-director | 15, 9, 4, 2 |
| brief-auditor | 9, all on one day |
| owner-steps, comment-sicko | 2, 1 |
| screen-capturer and the four impeccable agents | 0 |
| general-purpose and other built-in types | 654 |

- **Only the builder and the main session write runs.** brief-builder opened 56% of the 898 runs, general-purpose
  agents given a builder's job 15%, and most of the rest are the main session. The auditor and owner-steps are read
  only by a hook, on purpose.
- **Names are regular now.** Since 2026-12-07, 336 of 344 runs are signed `builder...` or `controller`.
- **Runs are short.** Median 7 min, 90th percentile 48 min; 200 of them lasted under a minute, recorded after the work.
- **It is quiet most of the time.** Between 9:00 and midnight over the last 14 days, a run was open 17% of the time.
  When one is open, it is the only one 54% of the time.
- **One type, many projects.** An agent edits two repos in at most 1% of cases, but the same type works in two or more
  projects in 58% of the minutes when any subagent runs. Two or more agents share a project in 16% of them.
- **Projects are where the life is.** 27 had subagents in the last 7 days, and 29 have a ticket in the active sprint.

## What others built

| Project | What it does | For us |
|---|---|---|
| [Pixel Agents](https://github.com/pixel-agents-hq/pixel-agents) | VS Code and browser office, hooks and transcripts, 10,745 stars, MIT | The states everyone uses; its furniture licence is [an open question](https://github.com/pixel-agents-hq/pixel-agents/issues/355) |
| [Cubicle](https://github.com/caglarutkuguler/cubicle) | Polls a JSON feed every 4 s, GET only, MIT, no image files | Closest to this page |
| [Star-Office-UI](https://github.com/ringhyacinth/Star-Office-UI) | The agent posts its state, 7,620 stars | Art is non-commercial only; no push since 2026-03-11 |

- **States converge** on working at a desk, waiting with a raised hand, idle in a lounge, just finished, and error.
- **The trap is a dead agent that looks busy.** One user had
  [123 agents after ten days](https://github.com/pixel-agents-hq/pixel-agents/issues/413), 3 of them recently active.
- **Use is thinly reported,** mostly by authors. A [Hacker News](https://news.ycombinator.com/item?id=47423023) comment:
  "It's fun. That's the utility." Nobody argued for one to three agents. No long-term verdict was found.
- Nothing public says how the streamer's page was built.

## How the board could learn the agent

| Way | Good | Bad |
|---|---|---|
| The run's author name | No server change; 97% of builder runs since 2026-12-07 | Only builder and main session |
| `start --agent` | States the type | Only agents that open runs |
| Claude Code hooks | Every local agent, no one has to remember | `SubagentStart` and `SubagentStop` carry the type but no ticket; the docs don't cover killed agents |
| `brief-board sync` | None | Runs by hand; the median gap between syncs that changed something is 16 h |

The page starts from the names, and visits (brief 42) add the rest.

## Art

- **Our own grids fit best.** The game-engine repo stores sprites as text grids and makes five farmers from one body
  with colour swaps and hats. Its Citadel game draws 2:1 pixel buildings with lit night versions.
- **Who draws what.** In that repo's blind trial, an agent writing the grid won the 32 px figure and sprite-gen's
  `pixel-draw` won the 16 px icon. `pixel-draw` took 44 s a drawing at 16 px, 168 s at 32 px and about 380 s at 48 px.
  It draws 8 to 48 px squares. sprite-gen's image and video modes need a login the owner declined on 2026-12-02.
- **Legs go wrong first.** Two of three walking figures drawn for a site in presentation-sites needed repairs by hand.
- **Packs.** [LimeZu](https://limezu.itch.io/modernoffice) forbids distributing the files.
  [2dPig's Pixel Office](https://2dpig.itch.io/pixel-office) is CC0 but has five people.

## Page tests (headless Chromium, no real phone)

- **Uneven pixels.** At a phone's pixel ratio of 2.625, art scaled by 3 CSS px mixes 7 and 8 device pixels per art pixel.
  Scaled by a whole number of device pixels it stays even, apart from an occasional column.
- **Animation.** Thirteen looping sprites cost 154 ms of main-thread work in 5 s with `background-position`, and under
  2 ms with `transform` or `opacity`.
- **Weight.** All the art should fit in 10 to 25 KB, an estimate from the farm's sheets.
- **Libraries,** gzipped without React: react-zoom-pan-pinch 4.4.0 16 KB, React Flow 13.1.0 86 KB, three 0.188.0
  139 KB, PixiJS 8.24.0 up to 198 KB, react-three-fiber with drei 258 to 480 KB. The board's script is about 170 KB.
- **Rules.** WCAG 2.2.2 (Level A) asks for a way to pause motion that starts by itself and lasts over five seconds.

## Not known

How it runs on the owner's Android phone, what it costs in battery, and how often the owner will open it. Brief 39
measures the first.
