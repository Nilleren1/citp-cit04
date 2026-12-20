import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import AuthField from "../../components/Auth/AuthField.tsx";
import ConfirmDialog from "../../components/ConfirmDialog.tsx";
import { useAuth } from "../../helpers/auth-context.tsx";
import { errorText } from "../../helpers/errors.ts";
import { PASSWORD_HINT, passwordProblem } from "../../helpers/passwords.ts";
import { changePassword, deleteUser, updateUser } from "../../services/users.ts";

/** The database column is varchar(50), and the API does not check it: a longer name gives a 500. */
const MAX_USERNAME = 50;

/** A spinner inside a button while its request runs. */
const ButtonSpinner = () => <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />;

export default function SettingsPage() {
  const { session, updateUsername, forget } = useAuth();
  const userId = session!.userId;
  const navigate = useNavigate();

  // Username
  const [username, setUsername] = useState(session!.username);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [nameBusy, setNameBusy] = useState(false);
  const name = username.trim();

  // Password
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);
  // The new password shows its error once the visitor has left the field, or after a try to save.
  const [nextTouched, setNextTouched] = useState(false);
  const [triedSave, setTriedSave] = useState(false);
  const nextProblem = passwordProblem(next);
  const nextError = nextTouched || triedSave ? nextProblem : null;
  // Shown as soon as the second field has text, so a typo shows before saving.
  const mismatch = confirm !== "" && confirm !== next;

  // Delete
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  // Whether the "Delete your account?" dialog is open.
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function saveUsername(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setNameMsg(null);
    setNameBusy(true);
    try {
      const user = await updateUser(userId, { username: name });
      updateUsername(user.username);
      setUsername(user.username);
      setNameMsg({ ok: true, text: "Username updated." });
    } catch (err) {
      setNameMsg({ ok: false, text: errorText(err, "Could not update the username.") });
    } finally {
      setNameBusy(false);
    }
  }

  async function savePassword(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setPwMsg(null);
    setTriedSave(true);
    if (nextProblem) {
      document.getElementById("new")?.focus();
      return;
    }
    if (next !== confirm) {
      // The confirm field shows its own error.
      document.getElementById("confirm")?.focus();
      return;
    }
    if (next === current) {
      setPwMsg({ ok: false, text: "The new password is the same as the current one." });
      return;
    }
    setPwBusy(true);
    try {
      await changePassword(userId, { currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      setConfirm("");
      setNextTouched(false);
      setTriedSave(false);
      setPwMsg({ ok: true, text: "Password updated." });
    } catch (err) {
      setPwMsg({ ok: false, text: errorText(err, "Could not update the password.") });
    } finally {
      setPwBusy(false);
    }
  }

  async function handleDelete() {
    setDeleteError(null);
    setDeleting(true);
    try {
      await deleteUser(userId);
      forget();
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(errorText(err, "Could not delete the account."));
      setDeleting(false);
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
              onChange={(e) => setUsername(e.target.value)} required maxLength={MAX_USERNAME}
              autoComplete="username" autoCapitalize="none" spellCheck={false} />
            <button type="submit" className="btn btn-accent"
              disabled={nameBusy || name === "" || name === session!.username}>
              {nameBusy && <ButtonSpinner />}
              {nameBusy ? "Saving…" : "Save username"}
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
          <form onSubmit={savePassword} noValidate>
            <AuthField
              id="current"
              label="Current password"
              type="password"
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
            />
            <div className="row g-3">
              <div className="col-md-6">
                <AuthField
                  id="new"
                  label="New password"
                  type="password"
                  value={next}
                  onChange={setNext}
                  onBlur={() => setNextTouched(true)}
                  error={nextError}
                  hint={PASSWORD_HINT}
                  valid={next !== "" && nextProblem === null}
                  autoComplete="new-password"
                />
              </div>
              <div className="col-md-6">
                <AuthField
                  id="confirm"
                  label="Confirm new password"
                  type="password"
                  value={confirm}
                  onChange={setConfirm}
                  error={mismatch || (triedSave && confirm === "") ? "The new passwords do not match." : null}
                  valid={confirm !== "" && !mismatch}
                  autoComplete="new-password"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-accent mt-2" disabled={pwBusy}>
              {pwBusy && <ButtonSpinner />}
              {pwBusy ? "Saving…" : "Update password"}
            </button>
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
          <button className="btn btn-outline-danger" onClick={() => setConfirmDelete(true)} disabled={deleting}>
            {deleting && <ButtonSpinner />}
            {deleting ? "Deleting…" : "Delete account"}
          </button>
          {deleteError && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{deleteError}</div>}
        </div>
      </section>

      <ConfirmDialog
        show={confirmDelete}
        title="Delete your account?"
        confirmLabel="Delete account"
        onConfirm={handleDelete}
        onClose={() => setConfirmDelete(false)}
      >
        Your account, ratings, reviews, bookmarks and search history will be deleted for good.
        This cannot be undone.
      </ConfirmDialog>
    </div>
  );
}