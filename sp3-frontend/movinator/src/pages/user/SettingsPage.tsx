import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../helpers/auth-context.tsx";
import { changePassword, deleteUser, updateUser } from "../../services/users.ts";

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export default function SettingsPage() {
  const { session, updateUsername, forget } = useAuth();
  const userId = session!.userId;
  const navigate = useNavigate();

  // Username
  const [username, setUsername] = useState(session!.username);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Password
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Delete
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function saveUsername(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setNameMsg(null);
    try {
      const user = await updateUser(userId, { username: username.trim() });
      updateUsername(user.username);
      setUsername(user.username);
      setNameMsg({ ok: true, text: "Username updated." });
    } catch (err) {
      setNameMsg({ ok: false, text: errorText(err, "Could not update the username.") });
    }
  }

  async function savePassword(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPwMsg(null);
    if (next !== confirm) {
      setPwMsg({ ok: false, text: "The new passwords do not match." });
      return;
    }
    try {
      await changePassword(userId, { currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      setConfirm("");
      setPwMsg({ ok: true, text: "Password updated." });
    } catch (err) {
      setPwMsg({ ok: false, text: errorText(err, "Could not update the password.") });
    }
  }

  async function handleDelete() {
    if (!window.confirm("Permanently delete your account and all your data? This cannot be undone.")) return;
    setDeleteError(null);
    try {
      await deleteUser(userId);
      forget();
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(errorText(err, "Could not delete the account."));
    }
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 860 }}>
      <p className="eyebrow mb-1">Your library</p>
      <h1 className="h2">Account settings</h1>
      <p className="text-secondary mb-4">Update your username and password, or delete your account.</p>

      <section className="card mb-4">
        <div className="card-body">
          <h2 className="h5">Username</h2>
          <form onSubmit={saveUsername}>
            <label htmlFor="username" className="form-label">Username</label>
            <input id="username" className="form-control mb-3" value={username}
              onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
            <button type="submit" className="btn btn-accent" disabled={username.trim() === session!.username}>
              Save username
            </button>
          </form>
          {nameMsg && (
            <div className={`alert alert-${nameMsg.ok ? "success" : "danger"} py-2 mt-3 mb-0`}
              role={nameMsg.ok ? "status" : "alert"}>{nameMsg.text}</div>
          )}
        </div>
      </section>

      <section className="card mb-4">
        <div className="card-body">
          <h2 className="h5">Password</h2>
          <p className="text-secondary small">Enter your current password to set a new one.</p>
          <form onSubmit={savePassword}>
            <label htmlFor="current" className="form-label">Current password</label>
            <input id="current" type="password" className="form-control mb-3" value={current}
              onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" />
            <div className="row g-3 mb-1">
              <div className="col-md-6">
                <label htmlFor="new" className="form-label">New password</label>
                <input id="new" type="password" className="form-control" value={next}
                  onChange={(e) => setNext(e.target.value)} required minLength={8} autoComplete="new-password" />
              </div>
              <div className="col-md-6">
                <label htmlFor="confirm" className="form-label">Confirm new password</label>
                <input id="confirm" type="password" className="form-control" value={confirm}
                  onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
              </div>
            </div>
            <div className="form-text mb-3">Use at least 8 characters.</div>
            <button type="submit" className="btn btn-accent">Update password</button>
          </form>
          {pwMsg && (
            <div className={`alert alert-${pwMsg.ok ? "success" : "danger"} py-2 mt-3 mb-0`}
              role={pwMsg.ok ? "status" : "alert"}>{pwMsg.text}</div>
          )}
        </div>
      </section>

      <section className="card border-danger-subtle mb-4">
        <div className="card-body">
          <h2 className="h5">Delete account</h2>
          <p className="text-secondary small">
            Permanently delete your account and all associated data. This cannot be undone.
          </p>
          <button className="btn btn-outline-danger" onClick={handleDelete}>Delete account</button>
          {deleteError && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{deleteError}</div>}
        </div>
      </section>
    </div>
  );
}