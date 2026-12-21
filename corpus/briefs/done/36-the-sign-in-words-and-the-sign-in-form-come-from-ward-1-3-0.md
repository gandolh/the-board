# Brief 36: The sign-in words and the sign-in form come from Ward 1.3.0

**Depends on:** wzd_auth task 15 (ward-auth 1.3.0).

**Builder:** Sonnet: two vendored copies, the messages module rewritten on the library and the sign-in form on its hook.

**Before you start:** run `brief-board guide`.

Filed 2026-12-21 by my-personal-skills' third look at shared code.

## Context

Ward's library 1.3.0 (wzd_auth task 15; its `CHANGELOG.md` entry is the contract) adds three things that the
apps each copied around it:

- `authMessages(appName)` in `ward-auth-react.js`: the sign-in words every app now shares, with the app's name in
  them. It returns `waitText`, `loginMessage`, `wardSignInMessage`, `sessionReasonMessage` and `accountMessage`. The
  owner chose one set for every app on 2026-12-21.
- `useSignInForm({ pending, login, onSignedIn })` in `ward-auth-react.js`: the sign-in form's state and its submit
  (the name trimmed, the first empty field focused and marked, the password cleared and focused after a refusal).
  It renders nothing.
- `sameOrigin(request, publicOrigin)` in `ward-auth.js`: the origin check behind Ward's own routes.

Moving from 1.1.0 also brings 1.2.0. A sign-in cancelled at Ward now comes back as `cancelled` rather than as
`access_denied`, and the shared words say "Sign-in cancelled." for it.

brief-board's side, as of 2026-12-21:

- `server/vendor/ward/` and `web/vendor/ward/` hold ward-auth 1.1.0.
- `web/src/messages.ts` exports `loginMessage`, `wardSignInMessage`, `sessionReasonMessage` and `accountMessage`, imported by `LoginPage.tsx`, `AccountPage.tsx`, `LinkWard.tsx` and `LinkWard.test.tsx`. Its sentences have drifted from the shared set.
- `web/src/LoginPage.tsx` holds the shared submit; after a sign-in it calls `ward.reset()`.
- `web/e2e/account.spec.ts` asserts "That password is wrong. Type your brief-board password again.", which becomes
  the shared "That isn't your current password.".

## Decisions

All settled. None is open.

- **The copies:** from the wzd_auth checkout, `npm run vendor -- <this repo>/server/vendor/ward`, then the
  same for `web/vendor/ward`. Never edit them; a newer version is vendored over them.
- **`web/src/messages.ts`** becomes `export const { loginMessage, wardSignInMessage, sessionReasonMessage,
  accountMessage } = authMessages("brief-board");`, so no importer changes. `waitText` isn't exported: nothing here imports it.
- **The words users read** change to the shared set where brief-board's differed (the words are wzd_auth task 15's table).
  The app's name stays in them, and `cancelled` gets "Sign-in cancelled.".
- **The sign-in page:** `web/src/LoginPage.tsx` takes its state from
  `useSignInForm({ pending, login, onSignedIn: ward.reset })`, which replaces its `username`, `password` and `missing`
  state, the two refs and `submit`. Its markup and the hints shown for an empty field stay.
- **Tests:** a test that asserts a sentence that changed gets the new sentence, and nothing else in it changes. Every
  other test, e2e included, passes unchanged. `npm run check` runs no e2e, so grep `e2e/` for each sentence that
  changed as well.
- **Nothing else changes:** the server's code (only its vendored copy moves), routes, payloads, markup, styles and every word outside the sign-in and account messages.

## Files you OWN

- `server/vendor/ward/` and `web/vendor/ward/` (generated)
- `web/src/messages.ts`, `web/src/LoginPage.tsx`
- test files, `web/e2e/account.spec.ts` included, only for a sentence that changed
- `corpus/wiki/` lines that name the Ward version or where the sign-in words live, `corpus/log.md`

## Files you must NOT touch

- the vendored copies by hand, other components, the server's routes, other repos

## Steps

1. Vendor ward-auth 1.3.0 into both folders.
2. Rewrite the messages module and the sign-in page as decided.
3. Update only the test sentences that changed; `npm run check`; then `npm run build`.

## Acceptance

- [ ] `npm run check` exits 0, and `git diff --stat` lists no test file other than those asserting a changed sentence.
- [ ] `server/vendor/ward/README.md` and `web/vendor/ward/README.md` name ward-auth 1.3.0.
- [ ] `web/src/messages.ts` holds no `switch`: its words come from `authMessages`.
- [ ] `npm run test:e2e -w @brief-board/web -- account.spec.ts` passes with the new sentence.
- [ ] `npm run build` exits 0.
- [ ] `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts brief-board all` from the vps-deploy checkout: the server's copy and the web client both change.

## Owner decisions

- 2026-12-21, owner: one set of sign-in words for every app, with the app's name in them; a sign-in cancelled
  at Ward reads "Sign-in cancelled.". The form hook and the origin check are task 15's technical calls.

## Outcome (2026-12-21)

Built in 4e55005. ward-auth 1.3.0 is vendored in `server/vendor/ward/` and `web/vendor/ward/` (README names 1.3.0). `web/src/messages.ts` is one line on `authMessages("brief-board")`, no `switch`; `LoginPage.tsx` takes its state from `useSignInForm({ pending, login, onSignedIn: ward.reset })`. The wrong-password sentence on the account page is now "That isn't your current password."; tests changed: `LinkWard.test.tsx` (the sentence, and the rendered-HTML check escapes the apostrophe as `&#x27;`) and `e2e/account.spec.ts`.

**Checks run:** `npm run check` exit 0 (414 tests in 36 files, as before), `npm run build` exit 0, `npm run test:e2e -w @brief-board/web -- account.spec.ts` passes.
**Deviation:** the hook's result is destructured in `LoginPage.tsx`, not kept as one `form` object: the React compiler lint rule reports "Cannot access refs during render" on every `form.x` read, because the object holds refs.
**Checks skipped:** image build and health check (the controller's step). Check: sign in page shows, wrong password shows "Wrong username or password.", empty field focuses and marks.
**Owner step:** from the vps-deploy checkout, `node cli.ts brief-board all`.
