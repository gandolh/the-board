# Brief 55: Housekeeping: two full wiki pages get room

**Depends on:** none. It is best built first, because each brief that changes the board adds a line to one of the two
pages.

**Builder:** Sonnet: whole sections move to two new pages, word for word.

**Before you start:** run `brief-board guide`.

Filed 2026-12-24 from this repo's open todos, which the owner had read and asked to be built: stored data stays as it
is, and nothing a person sees changes without an approved drawing. The code was read again before filing. Line numbers
are from that day.

## Context

Two pages of the wiki are full. The next brief that adds a line to either fails the corpus check and has to split the
page first, in the middle of its own work.

`corpus/lint.sh:22` allows 200 lines, and `corpus/wiki/architecture.md` and `corpus/wiki/status.md` both have 200. All
six open briefs name `corpus/wiki/status.md`, and brief 42 names both. `corpus/wiki/glossary.md` is near the limit
too, at 195.

## Decisions

All settled. None is open.

- **`corpus/wiki/architecture.md` loses its section "Server"** (lines 105-155) to a new page for the server. It is the
  longest section, and an agent that works in `web/` or `cli/` doesn't need it.
- **`corpus/wiki/status.md` loses the paragraphs on built briefs** (lines 169-197, from brief 22 to brief 31) to a new
  page for the briefs built before December. `corpus/CLAUDE.md` says that the status page gives a snapshot by area and
  doesn't list briefs. The section keeps its first paragraph, with the open ones.
- **Every sentence moves as it is.** Nothing is rewritten, shortened or put right here, so the change can be checked
  by comparing.
- **Each old place keeps one line** with a link to the new page.
- **The two new pages have the two frontmatter keys,** with a summary that says which question they answer.
- **The glossary stays.** It has five lines left and no open brief that fills them.

## Files you OWN

- `corpus/wiki/architecture.md`, `corpus/wiki/status.md`, the two new pages, `corpus/index.md` (by the script)
- the other pages of `corpus/wiki/` and `docs/`, only where a link pointed at the section that moved

## Files you must NOT touch

- `corpus/briefs/done/`, `corpus/log.md` (but for this brief's own entry), `corpus/lint.sh`

## What to do

1. Move the two parts. Look for links to them: `grep -rn "architecture.md\|status.md" corpus docs README.md`.
2. Run `bash corpus/lint.sh --index`, then `bash corpus/lint.sh`. Do it before the brief moves to
   `corpus/briefs/done/`: after that the check also names older links of the log.

## Acceptance

- `bash corpus/lint.sh` names no page over the limit and no broken link. The two old pages have 175 lines or fewer.
- Every line that left a page is in a new one: the sorted lines of the old two pages, taken from git, are all in the
  four pages of today. The outcome note holds the command and its empty result.
- `npm run check` exits 0.

## Outcome (2026-12-25)

Built in the commit that ends in "(brief 55)". The section "Server" is now `corpus/wiki/server.md`, and the paragraphs
from brief 22 to brief 31 are `corpus/wiki/built-briefs.md`. `architecture.md` has 152 lines and `status.md` has 173,
counted as the corpus check counts them, without the frontmatter.

- **Every line that left is in a new page.** From the root of the repo, on the day of the commit, this printed nothing:

  ```
  comm -23 \
    <(for p in architecture status; do git show 26b8dfc:corpus/wiki/$p.md | sed '1,/^updated:/d'; done | sort -u) \
    <(cat corpus/wiki/{architecture,status,server,built-briefs}.md | sort -u)
  ```

  It leaves the frontmatter out. The date changed in both pages, and the summary of `architecture.md` now sends a reader
  who looks for the server's error codes to `server.md`.
- **No link had to move.** None in `corpus/wiki/` or `docs/` pointed at a section that left.
- **"Before December" holds one brief of December:** 31, built on 2026-12-05, stood in the lines the brief named. The
  page's summary says so.
- `bash corpus/lint.sh` is clean and `npm run check` exits 0.
