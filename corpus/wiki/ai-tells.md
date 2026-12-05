---
summary: What an unslop pass would change in brief-board's UI text and look, researched 2026-12-01 (brief 30, nothing changed). The words are nearly clean (4 Change, 2 Owner, 17 Keep of 23 findings; no AI vocabulary, no em dash, no exclamation mark, no emoji, no curly quote). The look is clean (detector 2 hits on 47 files, both Keep; 13 judged findings, 13 Keep, 0 Change, 0 Owner). Built 2026-12-05 as brief 32, both owner calls kept.
updated: 2026-12-05
---

# AI tells in brief-board's text and look

Research for [brief 30](../briefs/done/30-find-the-ai-tells-in-the-ui-text.md). Nothing outside `corpus/` changed. The four
Change findings are in [the todo](../todos/unslop-the-ui.md). The owner approved them on 2026-12-05 and
[brief 32](../briefs/done/32-unslop-the-ui.md) built them, keeping both owner calls as recommended. Quoted strings below are
copied from the source as of 2026-12-01.

## Summary

| Part | Measure | Count |
|---|---|---|
| Words | UI strings read (hand count; each ternary branch and template literal once, labels and aria text included) | about 230 |
| Words | Files read | 34 non-test files in `web/src/` plus `web/index.html`; 4 in `shared/src/`; 6 server files read at their message sites |
| Words | Findings | 23: 4 Change, 2 Owner, 17 Keep |
| Words | Change and Owner, by pattern | 11 (synonyms): 1. 23 (filler): 1. 27 (names no mechanism): 3. 8 (fancy verb): 1 |
| Look | Files given to the detector (47: 27 `.tsx`, 18 `.ts`, 1 `.css`, 1 `.html`; 12 are tests) | 47 |
| Look | Detector hits, by rule | 2: `border-accent-on-rounded` 1, `side-tab` 1 (same 2 with `--no-config --no-design-system --no-inline-ignores`) |
| Look | Judged findings | 13 (the 2 hits and 11 hand-read): 0 Change, 0 Owner, 13 Keep |

brief-board has little slop. The words are short, plain and name a cause and a next step, and 9 of the 17 Keep rows are
strings the approved board drew word for word. The four Change rows sit on screens the board never drew (sign-in,
account, the Backlog note in the detail panel). The look follows the approved design, and both detector hits are drawn
parts of it.

## What was searched

- **Words.** `web/src/` (34 non-test `.ts`, `.tsx` and `.css` files), `web/index.html`, the shared files that build
  visible text (`shared/src/needs.ts`, `duration.ts`, `blocked.ts`, `status.ts`), and the server's message sites:
  `server/src/lib/api-error.ts`, `server/src/plugins/errors.ts`, `server/src/plugins/auth/index.ts`, `server/src/features/*/routes.ts`, `server/src/app.ts` and the
  need reasons in `server/src/db/store.ts` (not under `features/`, but they reach the screen). Not searched: `cli/`
  (agents read it), tests, comments, the corpus, seed data, `web/vendor/` (a generated copy). Ticket titles, summaries,
  comments and need reasons' bodies are data. brief-board has no web manifest and no meta description, so
  `web/index.html` holds only the page title.
- **Greps**, each run on 2026-12-01: `—`, `–`, `…`, `“ ” ‘ ’`, `!` inside strings, the HTML entities (`&rsquo;`,
  `&hellip;`, `&mdash;` and kin), emoji and arrow ranges, the AI vocabulary (the skill's lists plus additionally, crucial,
  delve, enhance, seamless, robust, leverage, utilize, empower, elevate, unlock, journey, vibrant, effortless, powerful),
  the UI phrases (`Oops`, `Whoops`, `Uh oh`, `Successfully`, `Something went wrong`, `Please `, `Welcome to`, `Get
  started`, `Let's`, `Click here`) and title case in strings. Over `web/src/` the only matches were `Loading…`-style
  ellipses (7 strings, all waiting states), three arrow glyphs and `just now`; no dash, curly quote, entity, `!`, emoji or
  other phrase matched. Over the server message sites nothing matched. Then every UI file was read, and every thing the
  interface names was listed with its names.
- **Look.** On 2026-12-01, from the repo root:
  `node <run folder>/impeccable/scripts/detect.mjs --json web/src web/index.html`. Exit 2 (it found something), stderr
  empty, so it did not run degraded. The repo has no `.impeccable` config. `web/DESIGN.md` exists and the detector's
  design-system loader looks for that name; the second run, with `--no-config --no-design-system --no-inline-ignores`,
  gave the same 2 hits. It reads `.html .css .jsx .tsx .js .ts .vue .svelte .astro`; brief-board has no PHP or other
  template. The JSON stayed in the session scratchpad. Then `web/src/styles/index.css`, `looks.ts` and every screen's
  component were read against the product slop test, and `design/estate-redesign/` (README, direction, critiques, board
  notes, the seven canvases) and `web/DESIGN.md` for rulings.
- **Left out.** Rendered checks (contrast at real sizes, overflow, motion) need a running app.

## Where the approved design stops

The board drew the board, the detail panel, Older Done, and on its direction sheet the five states: loading, empty, no
match, API down and nothing older. It never drew Sprints, Blocked by, sign-in, the account page or the gate's states
(`web/DESIGN.md`, "What was not drawn"). A string the board drew word for word is Keep. Rows 1 to 4 below are all in the
undrawn part. Apostrophes: the source has 0 curly lines in UI text (the canvases draw straight apostrophes in UI strings
and curly ones only inside demo data), so there is no apostrophe call here.

## The words, before and after

Change findings (all in the todo):

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `web/src/messages.ts:50` | `Ward is unreachable right now, so your Ward sign-in has paused. Sign in with your password.` | `Ward isn't answering right now, so your Ward sign-in has paused. Sign in with your password.` | 11 |
| `web/src/AccountPage.tsx:67` | `Ward is linked. You can sign in with it from now on.` | `Ward is linked. You can sign in with it.` | 23 |
| `web/src/DetailPanel.tsx:154` | `Sync keeps this ticket to its todo. It leaves Backlog when the todo is promoted to a brief.` | `Sync keeps this ticket while its todo is open. It leaves Backlog when the todo is promoted to a brief.` | 27 |
| `web/src/DetailPanel.tsx:158` | `Sync keeps this ticket to its brief in blocked/. It leaves Backlog when the brief goes back to todo/.` | `Sync keeps this ticket while its brief is in blocked/. It leaves Backlog when the brief goes back to todo/.` | 27 |

Why each one:

- **One failure, three wordings.** Ward being down is "Ward isn't answering." (`messages.ts:35`), "Ward isn't answering
  right now. Try again later." (`messages.ts:77`) and "Ward is unreachable right now" (`messages.ts:50`). The proposal
  uses the wording the other two share, and is shorter.
- **Filler.** "From now on" adds nothing to "you can sign in with it".
- **Says nothing about the mechanism.** "Keeps this ticket to its todo" never says why the ticket exists. The glossary's
  Backlog entry says it holds one ticket per open todo and, for a blocked brief, that it waits while the brief is in
  `blocked/`. The proposed text states that condition and is 12 and 6 characters longer, because today's leaves out the
  condition the reader needs.

Found while reading (no pattern, so not Change rows):

- `web/src/TopBar.tsx:90` writes `Trying again every 10` and line 91 `seconds.`, while `web/src/usePolling.ts:3` sets
  `POLL_MS = 10_000`. The number in the text is a copy of the constant. Fix: build it from `POLL_MS`.
- `shared/src/duration.ts:30` builds `ran ≥ <1m` for a stale run that was heard less than a minute after it started
  (`≥` plus `<`). The board's critique noted it on 2026-11-12 and left it to the app. `runDurationText` is shared with
  the CLI, whose tests assert the text (`cli/src/cli.test.ts:225`, `:259`), so the fix is an owner step outside this
  repo's web code.
- The need reasons `server/src/db/store.ts:286` (`#${entry.question.number} ${entry.question.text}`) and `:298`
  (`stale run by ${entry.run.author}`) reach the Needs you rows (`web/src/NeedsStrip.tsx:121`). The direction sheet draws
  "Run by builder-b, silent for 30 hours" and a question without the `#1`. Both code strings date from 2026-11-06
  (`git log -S`, 88ffb13), a week before the board, so the board's fixture diverged; it is not drift. A test asserts the
  stale wording (`server/src/features/board/routes.test.ts:134`).
- Server error bodies never reach the page. `web/src/api.ts:36` throws ``${path} answered ${res.status}`` and
  `web/src/usePolling.ts:27-29` (`catch`, then `failing: true`) and `web/src/DetailPanel.tsx:69` (`setFailed(true)`) only set a failed flag. So `server/src/plugins/errors.ts:9`
  (`the board hit an error; see its log`), `server/src/lib/api-error.ts` and the auth message at
  `server/src/plugins/auth/index.ts:94` are read by the CLI, not shown.

Keep rows (each with its reason). Rows 1 to 9 are drawn on the board:

| # | File and line | Text | Reason |
|---|---|---|---|
| 1 | `shared/src/status.ts:15-23`, `web/src/TopBar.tsx:12-13` | `Backlog`, `To Do`, `In Progress`, `Blocked`, `Ready for test`, `Ready for deploy`, `Done`, `Older Done`, `Sprints` | The board's vocabulary across the estate (brief 30's decision); the canvases draw them. `To Do`, `In Progress` and `Older Done` are title case, and Keep |
| 2 | `web/src/TopBar.tsx:74,109,117,126,136` | `Updated 10:30:06 AM`, `1 blocked`, `Sprint 3 · since 2026-11-02`, `Tag`, `All tags` | Drawn word for word; the `·` is the controller's ruling |
| 3 | `web/src/Board.tsx:132-133,167` | `2 open · 1 done`, `Backlog, Blocked: empty` | Drawn; the owner approved the new word "empty" (board notes, asks 2). The colon is the drawn form |
| 4 | `web/src/NeedsStrip.tsx:9-20,77,97,131` | `Question`, `Stale run`, `To test`, `To deploy`, `Needs you`, `Show all`, `Show all N` | Drawn; the board notes keep today's own `Show all` button |
| 5 | `web/src/Card.tsx:58,70` | `Blocked by: {condition}`, `1 question` | Drawn |
| 6 | `web/src/runs.ts:13,16,24`, `shared/src/duration.ts:31-32` | `stale run, heard 30h ago`, `running 2h`, `heard 3m ago`, `moved to Ready for test`, `took 2h` | Drawn. Not drawn and plain: `no run` (`runs.ts:10`), `released, unfinished` (`:25`), `stale; sync put the ticket in Backlog` (`:26`), which name the actor |
| 7 | `web/src/DetailPanel.tsx:92,107,163,173,186,198,210,238,255,262,317` | `Copy key`, `Status`, `Summary`, `Questions`, `Open`/`Answered`, `Answer from owner, …`, `Comments`, `Earlier runs`, `History`, `Created in …`, `Copied` | Drawn sections and labels; short labels with no pattern |
| 8 | `web/src/DonePage.tsx:30,58` | `Tickets that reached Done more than 14 days ago, by project, newest first.`, `Nothing older than 14 days yet.` | Drawn on the Older Done screens and the direction sheet |
| 9 | `web/src/App.tsx:85`, `DetailPanel.tsx:97`, `AuthGate.tsx:13` | `No tickets yet. An agent runs brief-board sync to fill the board.`, `Couldn't load this ticket.`, `Loading…` | Drawn on the direction sheet's states; each names a cause or a next step |
| 10 | `web/src/App.tsx:82` | `None of these tickets are on the board with this filter.` | Not drawn. Plain, and says why the board is empty |
| 11 | `web/src/messages.ts:13-58` (`loginMessage`, `wardSignInMessage`, `sessionReasonMessage`) | `Wrong username or password.`, `Too many tries. Wait 30 seconds, then try again.` and the Ward ones | Each names the cause and the next step. The wait time comes from the server (`waitText`) |
| 12 | `web/src/messages.ts:26,85` | `Couldn't sign in. Try again.`, `That didn't work. Try again.` | Fallbacks for a code the switch doesn't list; no cause is known, and they give a next step |
| 13 | `web/src/messages.ts:37,54,79` | `Sign in with Ward isn't set up right on this server. Sign in with your password.` and `Ward isn't set up right on this server. Check the WARD_OIDC settings.` | Say what is wrong and what to do. The setting is named where the reader can act on it (account page) |
| 14 | `web/src/AccountPage.tsx:39,49,51,56,59,80,89` | `← Back to the board`, `Signed in as`, `Signed in with`, `Linked`/`Not linked`, `Theme`, `Sign out`, `Sign out of Ward too` | Short labels, one name each. The arrow is a link glyph, not an emoji |
| 15 | `web/src/labels.ts:3-10`, `DetailPanel.tsx:117,130,167,212` | `Block reason`, `Test notes`, `Deploy steps`, `Confirmation`, `Conclusion`, `hidden (superseded)`, `none`, `No summary.`, `No comments.` | The glossary's message names; `superseded` is the corpus's own folder word |
| 16 | `web/src/SprintsPage.tsx:36,60,121,131,139`, `BlockedPage.tsx:27,49`, `shared/src/blocked.ts:24` | `The closed sprints, newest first, each with the tickets that were Done when it closed.`, `No sprint has closed yet.`, `Nothing is blocked.`, e.g. `18 blocked, waiting on 10 conditions.` | Undrawn pages, plain, glossary words, each with a cause or a count |
| 17 | `web/src/NeedsStrip.tsx:46,52`, `web/src/LoginPage.tsx:48` | `Needs you queue`, `Hide the queue`, `Sign in to see the board.` | The section's aria-label differs from the drawn `Needs you` on purpose: the radio group inside carries that name (`:80`) and two landmarks would collide |

## The look, before and after

The detector found two hits; both are drawn parts of the approved look. Then the hand-read findings.

| File and line | What is there | Verdict | Rule or test point |
|---|---|---|---|
| `web/src/Board.tsx:70` | `border-t-3` on the status chips, a 3 px coloured cap on a rounded chip | Keep: the critique accepted the same `border-accent-on-rounded` hit "as continuity" (6 on the direction sheet); `web/DESIGN.md` records "a 3 px status-coloured cap" | Detector `border-accent-on-rounded` |
| `web/src/NeedsStrip.tsx:107` | `border-l-4 border-l-transparent`, ink when chosen (`data-pressed:border-l-ink`) | Keep: a selected-row marker, transparent otherwise. The canvas has `border-left:4px solid transparent` and `border-left-color:var(--color-ink)`; the critique asks for "an ink bar" on the chosen row | Detector `side-tab` |
| `web/src/DetailPanel.tsx:196` | `border-l-2 border-outline` beside an answer | Keep: a quote-style rule, drawn as `border-left:2px solid var(--color-outline)` | Side border |
| `web/src/components/ui/Dialog.tsx:28`, `web/src/styles/index.css:97-98` | The panel and sheet with a 32 px shadow | Keep: the critique dismissed `gpt-thin-border-wide-shadow` on the overlay level ("a sheet needs that shadow"); `web/DESIGN.md` names elevation 2 | Thin border, wide shadow |
| `web/src/styles/index.css:96` | `shadow-card`: `0 1px 3px`, none in dark | Keep: 3 px is not a wide soft shadow, and it is the drawn elevation 1 | Border and shadow |
| `web/src/Board.tsx:138,148` | Raised cards on sunk wells inside a lane | Keep: drawn ("raised cards on sunk wells") and named a strength to keep | Cards in cards |
| `web/src/DetailPanel.tsx:104`, `web/src/AccountPage.tsx:46` | The facts on a sunk well | Keep: drawn for the panel; the account page reuses it (`web/DESIGN.md`) | Cards in cards |
| `web/src/TopBar.tsx:249-251` | An icon above the label in the phone's bottom bar | Keep: drawn, and a standard tab bar | Icon tile over heading |
| `web/src/looks.ts:27`, `web/src/LoginPage.tsx:46`, `web/src/AuthGate.tsx:19` | A raised centred card holding the name, a form and one ink button | Keep: not drawn, but `web/DESIGN.md` specifies it from the drawn tokens and it is the standard sign-in form | Invented affordance |
| `web/src/looks.ts:20`, `LoginPage.tsx:98` | `BUTTON_PRIMARY`, an ink-filled button | Keep: ink is the accent (`web/DESIGN.md`: "Ink is the primary") | Mismatched controls |
| `web/src/DetailPanel.tsx:299`, `web/src/looks.ts:18` | The Copy button repeats the `BUTTON` class string | Keep: the same look twice in code, one control on screen | One control styled three ways |
| `web/src/components/ui/Collapsible.tsx:33`, `NeedsStrip.tsx:60` | A 150 ms chevron turn, off under reduced motion | Keep: ease, no bounce; `web/DESIGN.md` says it is the only transition | Gratuitous motion |
| `web/src/styles/index.css:85` | One family, Atkinson Hyperlegible Next, and its mono for keys | Keep: no display face where labels belong | Display font in labels |

Searched and not found: gradient text, glows or halos, a purple-to-blue palette (the accent is ink; purple is only the
Ready for deploy status colour), eyebrow chips, numbered section labels, bounce or pulse, all-caps body text
(`grep` for `uppercase` and `tracking-` found only the brand's `-0.01em`), emoji used as icons (every icon is inline SVG), side stripes on cards (the three `border-l-` uses above).

## Owner calls

1. **"carry the tag" (pattern 8).** `web/src/App.tsx:84` `No tickets carry the tag "…".`, `BlockedPage.tsx:49` `No blocked
   ticket carries the tag "…".` and `DonePage.tsx:57` `No ticket older than 14 days carries the tag "…".` The direction
   sheet draws the first and the last word for word, so a reword is the owner's call.
   - Keep "carry": drawn and approved, plain enough, and the pair of tests stays (`DonePage.test.tsx:39`,
     `BlockedPage.test.tsx:66`).
   - Say "have the tag" in all three: plainer, three strings change, and those two tests move.
   - Recommendation: keep. The verb is mild and the board approved it.
2. **"Showing what it said at" (pattern 27).** `web/src/TopBar.tsx:89-91` reads, line by line, `The board's API isn't
   answering.` then `{polled.fetchedAt ? ` Showing what it said at ${clock(polled.fetchedAt)}.` : ""} Trying again every 10`
   then `seconds.` Assembled: "The board's API isn't answering. Showing what it said at 10:30:06 AM. Trying again every
   10 seconds." The direction sheet draws it word for word.
   - Keep: drawn and approved, and "what it said" is plain.
   - Say "Showing the last answer, from 10:30:06 AM.": names the thing shown, same length.
   - Recommendation: keep. It reads fine and it is the board's text.

## What the pass would do

- **Files.** `web/src/messages.ts`, `web/src/AccountPage.tsx` and `web/src/DetailPanel.tsx` for the four Change rows. The
  look needs no file. Owner call 1, if taken, adds `App.tsx`, `BlockedPage.tsx`, `DonePage.tsx` and their two tests;
  call 2 adds `TopBar.tsx`.
- **Tests and selectors.** None asserts the four Change strings (greps for each over `web/src`, `web/e2e`, `cli/src`,
  `server/src` and `shared/src` found only the source line). The found-while-reading `POLL_MS` fix and the `<1m` fix are
  not part of it.
- **Deploy.** Web only: `node cli.ts brief-board deploy` from vps-deploy ([status](status.md) says that phase builds and
  uploads, and nothing restarts).
- **Size.** Sonnet, one commit for the four rows. `npm run check` once at the end.
