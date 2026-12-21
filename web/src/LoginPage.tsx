import { useEffect } from "react";
import { useLogin, useSession, useSignInForm, useWardSignIn } from "../vendor/ward/ward-auth-react.js";
import { appBase } from "./base";
import { BRAND, BUTTON, BUTTON_PRIMARY, FIELD, GATE, GATE_CARD, NOTICE } from "./looks";
import { loginMessage, sessionReasonMessage, wardSignInMessage } from "./messages";

export function LoginPage() {
  const session = useSession();
  const { login, pending, error } = useLogin();
  const ward = useWardSignIn();
  const { username, password, setUsername, setPassword, missing, usernameRef, passwordRef, submit } = useSignInForm({
    pending,
    login,
    onSignedIn: ward.reset,
  });

  useEffect(() => {
    document.title = "Sign in · brief-board";
  }, []);

  const signedOut = session.status === "signed_out" ? session : null;
  const notice = sessionReasonMessage(signedOut?.reason);

  return (
    <main className={GATE} aria-busy={pending || ward.pending || undefined}>
      <div className={GATE_CARD}>
        <h1 className={BRAND}>brief-board</h1>
        <p className="text-ink-muted">Sign in to see the board.</p>
        {notice !== null && (
          <p className={NOTICE} role="status">
            {notice}
          </p>
        )}

        <form className="flex flex-col gap-3" onSubmit={submit} noValidate aria-label="Sign in">
          <label className="flex flex-col gap-1 text-ink-muted">
            <span>Username</span>
            <input
              className={FIELD}
              ref={usernameRef}
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              value={username}
              aria-invalid={missing === "username" || undefined}
              onChange={(event) => {
                setUsername(event.target.value);
              }}
            />
            {missing === "username" && <span className="text-danger">Enter your username.</span>}
          </label>
          <label className="flex flex-col gap-1 text-ink-muted">
            <span>Password</span>
            <input
              className={FIELD}
              ref={passwordRef}
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              aria-invalid={missing === "password" || undefined}
              onChange={(event) => {
                setPassword(event.target.value);
              }}
            />
            {missing === "password" && <span className="text-danger">Enter your password.</span>}
          </label>
          {error !== null && (
            <p className="text-danger" role="alert">
              {loginMessage(error)}
            </p>
          )}
          <button type="submit" className={BUTTON_PRIMARY} disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>

        {signedOut?.ward.enabled && (
          <div className="flex flex-col gap-2">
            <p className="text-center text-ink-muted" aria-hidden="true">
              or
            </p>
            <button
              type="button"
              className={BUTTON}
              disabled={ward.pending}
              onClick={() => void ward.signIn({ returnTo: appBase() })}
            >
              {ward.pending ? "Opening Ward…" : "Sign in with Ward"}
            </button>
          </div>
        )}
        {ward.error !== null && (
          <p className="text-danger" role="alert">
            {wardSignInMessage(ward.error)}{" "}
            <button type="button" className="cursor-pointer font-medium text-ink underline" onClick={ward.reset}>
              Dismiss
            </button>
          </p>
        )}
      </div>
    </main>
  );
}
