import { useState, type SubmitEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import AuthField from "../components/Auth/AuthField.tsx";
import AuthLayout from "../components/Auth/AuthLayout.tsx";
import { useAuth } from "../helpers/auth-context.tsx";
import { returnPath } from "../helpers/auth-redirect.ts";
import { errorText } from "../helpers/errors.ts";
import { ApiError } from "../services/api.ts";

/** The API's rule for passwords (POST /users). */
const MIN_PASSWORD = 8;
/** The database column is varchar(50), and the API does not check it: a longer name gives a 500. */
const MAX_USERNAME = 50;

/** The fields, in the order they are on the page. Also their ids. */
const FIELDS = ["username", "password", "confirm"] as const;
type Field = (typeof FIELDS)[number];

export default function SignupPage() {
  const { isLoggedIn, signup } = useAuth();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  // A field shows its error once the visitor has left it, or after the first try.
  const [touched, setTouched] = useState<Record<Field, boolean>>({ username: false, password: false, confirm: false });
  const [submitted, setSubmitted] = useState(false);
  // The username the API said is taken. Typing another one clears the message by itself.
  const [takenUsername, setTakenUsername] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Also what happens right after signing up: isLoggedIn turns true and this sends the visitor on.
  if (isLoggedIn) return <Navigate to={returnPath(location.state)} replace />;

  const name = username.trim();
  const errors: Record<Field, string | null> = {
    username:
      name === "" ? "Choose a username."
      : name === takenUsername ? "That username is taken. Try another one."
      : null,
    password: password.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters.` : null,
    confirm:
      confirm === "" ? "Type the password again."
      : confirm !== password ? "The passwords do not match."
      : null,
  };
  const shownError = (field: Field) => (submitted || touched[field] ? errors[field] : null);
  const leave = (field: Field) => () => setTouched((t) => ({ ...t, [field]: true }));

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    const firstInvalid = FIELDS.find((field) => errors[field] !== null);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await signup({ username: name, password });
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.status === 409) {
        setTakenUsername(name);
        document.getElementById("username")?.focus();
      } else {
        setError(errorText(err, "Could not create the account."));
      }
    }
  }

  return (
    <AuthLayout
      eyebrow="Join Movinator"
      title="Create your account"
      subtitle="Keep a watchlist, rate what you have seen and get recommendations."
      footer={
        <>
          Already have an account? <Link to="/login" state={location.state}>Log in</Link>
        </>
      }
    >
      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

      {/* noValidate: the fields show our own messages instead of the browser's pop-ups. */}
      <form onSubmit={handleSubmit} noValidate>
        <AuthField
          id="username"
          label="Username"
          value={username}
          onChange={setUsername}
          onBlur={leave("username")}
          error={shownError("username")}
          hint="Shown next to your reviews."
          autoComplete="username"
          maxLength={MAX_USERNAME}
          autoFocus
        />
        <AuthField
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          onBlur={leave("password")}
          error={shownError("password")}
          hint={`At least ${MIN_PASSWORD} characters.`}
          valid={errors.password === null}
          autoComplete="new-password"
        />
        <AuthField
          id="confirm"
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={setConfirm}
          onBlur={leave("confirm")}
          error={shownError("confirm")}
          valid={errors.confirm === null}
          autoComplete="new-password"
        />
        <button type="submit" className="btn btn-accent w-100 py-2 mt-2" disabled={busy}>
          {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
