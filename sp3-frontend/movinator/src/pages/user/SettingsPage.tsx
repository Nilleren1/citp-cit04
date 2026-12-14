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
    <>
      <h1>Account settings</h1>
      <p>Update your username and password, or delete your account.</p>

      <section>
        <h2>Username</h2>
        <form onSubmit={saveUsername}>
          <label>
            Username
            <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
          </label>
          <button type="submit" disabled={username.trim() === session!.username}>Save username</button>
        </form>
        {nameMsg && <p role={nameMsg.ok ? "status" : "alert"}>{nameMsg.text}</p>}
      </section>

      <section>
        <h2>Password</h2>
        <p>Enter your current password to set a new one.</p>
        <form onSubmit={savePassword}>
          <label>
            Current password
            <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required autoComplete="current-password" />
          </label>
          <label>
            New password
            <input type="password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} autoComplete="new-password" />
          </label>
          <label>
            Confirm new password
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required autoComplete="new-password" />
          </label>
          <p>Use at least 8 characters.</p>
          <button type="submit">Update password</button>
        </form>
        {pwMsg && <p role={pwMsg.ok ? "status" : "alert"}>{pwMsg.text}</p>}
      </section>

      <section>
        <h2>Delete account</h2>
        <p>Permanently delete your account and all associated data. This cannot be undone.</p>
        <button onClick={handleDelete}>Delete account</button>
        {deleteError && <p role="alert">{deleteError}</p>}
      </section>
    </>
  );
}