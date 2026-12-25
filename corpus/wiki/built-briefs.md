---
summary: What the briefs built before December 2026 changed and when, in a few lines each with a link to the brief. Briefs 15 to 19 (long cells and Older Done, the house style, Base UI, Tailwind, the server structure), 21 to 23 (sprints, tags), 27 and 31 (the theme's own key, the vendored theme library, built 2026-12-05), and 08 to 14 in one line. "Not deployed" is as of the day each was built, not today. Open briefs and the state per area are status.md.
updated: 2026-12-25
---

# Briefs built before December

Moved out of [status.md](status.md) word for word on 2026-12-25.

[22, tags on existing tickets](../briefs/done/22-tags-on-existing-tickets.md) is built (2026-11-12), not
deployed: `POST /api/tickets/:key/tags` with migration 8, `tag` / `untag` / `list --tag`, the taxonomy in
[tags.md](tags.md) and `scripts/tag-tickets.mjs` for the owner to run after the `server` deploy.
[23, tags reach closed sprints and Backlog](../briefs/done/23-tags-reach-closed-sprints-and-backlog.md) is built
(2026-11-12), not deployed, in the same deploy: a tag change is the one write a closed sprint's ticket and a
Backlog ticket take, and the script covers every sprint (274 tickets planned on 2026-11-12).

[21, sprints](../briefs/done/21-sprints.md) is built (2026-11-10), not
deployed; it ran before 19, which gave it a `sprints` feature.
[16, the house style and the quality harness](../briefs/done/16-the-house-style-and-the-quality-harness.md)
is built (2026-11-11), not deployed: vendored house-style 1.1.0, Prettier at 120, typed lint, knip,
dependency-cruiser, `npm run check`. Filed 2026-11-10 from the owner's calls of 2026-11-09, in run order:
[17, Base UI by the conventions](../briefs/done/17-base-ui-by-the-conventions.md)
is built (2026-11-11), not deployed: the wrappers in `web/src/components/ui/`, the needs strip a
`RadioGroup`.
[18, the web app to Tailwind](../briefs/done/18-the-web-app-to-tailwind.md) is built (2026-11-11), not
deployed: one Tailwind stylesheet, the Light / Dark / System switch, `check-base-ui` strict. And:
[19, the server in the code structure](../briefs/done/19-the-server-in-the-code-structure.md)
is built (2026-11-11), not deployed: features and plugins with a schema on every route, `server.ts` as the entry
(the container's `CMD` changes), one zod copy, `check-structure` strict.
No bump brief: `@base-ui/react` is pinned at 1.9.0 and the lockfile resolves it.
Briefs 08 to 14 (runs, questions, durations, needs, holds, @fastify/static, blocked folders) are built and
deployed (confirmed 2026-11-09).
[15, a long cell scrolls and older Done gets a page](../briefs/done/15-a-long-cell-scrolls-and-older-done-gets-a-page.md)
is built (2026-11-09), not deployed.
[27, the colour mode is kept under brief-board's own key](../briefs/done/27-the-colour-mode-is-kept-under-its-own-key.md)
is built (2026-11-26), not deployed: `brief-board.theme`, the old bare `theme` read once; web build only.
[31, the theme store comes from the vendored theme library](../briefs/done/31-the-theme-store-comes-from-the-vendored-theme-library.md)
is built (2026-12-05), not deployed: theme 1.0.0 vendored, the boot script from its Vite plugin; web build only.
