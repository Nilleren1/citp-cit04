import { useState, type SubmitEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import AuthField from "../components/Auth/AuthField.tsx";
import AuthLayout from "../components/Auth/AuthLayout.tsx";
import { useAuth } from "../helpers/auth-context.tsx";
import { returnPath } from "../helpers/auth-redirect.ts";
import { errorText } from "../helpers/errors.ts";

export default function LoginPage() {
  const { isLoggedIn, sessionExpired, login } = useAuth();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // Field errors show only after the first try, not while the visitor is still typing.
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Also what happens right after logging in: isLoggedIn turns true and this sends the visitor back.
  if (isLoggedIn) return <Navigate to={returnPath(location.state)} replace />;

  const usernameError = username.trim() === "" ? "Enter your username." : null;
  const passwordError = password === "" ? "Enter your password." : null;

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    if (usernameError || passwordError) {
      // Straight to the field that needs fixing.
      document.getElementById(usernameError ? "username" : "password")?.focus();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      // The API trims the username too; the password is sent exactly as typed.
      await login({ username: username.trim(), password });
    } catch (err) {
      setError(errorText(err, "Could not log in."));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Log in to Movinator"
      subtitle="Pick up your watchlist, ratings and search history where you left them."
      footer={
        <>
          New to Movinator?{" "}
          {/* The state goes along, so signing up also returns to the page the visitor came from. */}
          <Link to="/signup" state={location.state}>Create an account</Link>
        </>
      }
    >
      {sessionExpired && (
        <div className="alert alert-warning py-2" role="status">
          Your session expired. Log in again to continue.
        </div>
      )}
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

      {/* noValidate: the fields show our own messages instead of the browser's pop-ups. */}
      <form onSubmit={handleSubmit} noValidate>
        <AuthField
          id="username"
          label="Username"
          value={username}
          onChange={setUsername}
          error={submitted ? usernameError : null}
          autoComplete="username"
          autoFocus
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          error={submitted ? passwordError : null}
          autoComplete="current-password"
        />
        <button type="submit" className="btn btn-accent w-100 py-2 mt-2" disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
