import { useEffect, useState } from "react";
import type { RatingDto } from "../../../../sp2-backend/src/dto/types.ts";
import { useAuth } from "../helpers/auth-context.tsx";
import { useLoginRedirect } from "../hooks/useLoginRedirect.ts";
import { ApiError, idFromUrl } from "../services/api.ts";
import { createRating, deleteRating, getUserRating, updateRating } from "../services/ratings.ts";
import { errorText } from "../helpers/errors.ts";
import ConfirmDialog from "./ConfirmDialog.tsx";

/**
 * The logged-in user's rating and review of one title. onChange tells the page to reload the other ratings.
 * The details page unmounts it while it loads the next title, so it never has to reset itself.
 */
export default function Rating({ titleUrl, onChange }: { titleUrl: string; onChange: () => void }) {
  const { session } = useAuth();
  const goLogin = useLoginRedirect();
  const tconst = idFromUrl(titleUrl);
  const userId = session?.userId;

  const [rating, setRating] = useState<RatingDto | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [review, setReview] = useState("");
  // Until the user's rating is known, Save could create a second rating instead of updating the first.
  const [loaded, setLoaded] = useState(false);
  // While a change is saved: the buttons are off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  // Whether the "Remove your rating?" dialog is open.
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    getUserRating(userId, tconst)
      .then((r) => {
        if (ignore) return;
        setRating(r);
        setScore(r.rating);
        setReview(r.review ?? "");
      })
      .catch((err) => {
        // A 404 means the user has not rated the title.
        if (!ignore && !(err instanceof ApiError && err.status === 404)) {
          setMessage({ ok: false, text: errorText(err, "Could not load your rating.") });
        }
      })
      .finally(() => { if (!ignore) setLoaded(true); });
    return () => { ignore = true; };
  }, [userId, tconst]);

  if (!userId) {
    return (
      <section className="card">
        <div className="card-body d-flex justify-content-between align-items-center">
          <span>Log in to rate this title.</span>
          <button className="btn btn-accent btn-sm" onClick={goLogin}>Log in</button>
        </div>
      </section>
    );
  }

  const save = async () => {
    if (score === null) return;
    setBusy(true);
    setMessage(null);
    try {
      const text = review.trim();
      const saved = rating
        ? await updateRating(userId, tconst, { rating: score, review: text || null })
        : await createRating(userId, { title: titleUrl, rating: score, review: text || null });
      setRating(saved);
      setMessage({ ok: true, text: "Rating saved." });
      onChange();
    } catch (err) {
      setMessage({ ok: false, text: errorText(err, "Could not save your rating.") });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await deleteRating(userId, tconst);
      setRating(null);
      setScore(null);
      setReview("");
      setMessage({ ok: true, text: "Rating removed." });
      onChange();
    } catch (err) {
      setMessage({ ok: false, text: errorText(err, "Could not remove your rating.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card">
      <div className="card-body">
        <h2 className="section-title mb-3">Your rating</h2>
        <div className="d-flex flex-wrap gap-1 mb-3" role="group" aria-label="Your rating from 1 to 10">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" aria-pressed={score === n}
                    className={`btn btn-sm ${score !== null && n <= score ? "btn-accent" : "btn-outline-secondary"}`}
                    onClick={() => setScore(n)}>
              {n}
            </button>
          ))}
        </div>
        <label htmlFor="your-review" className="form-label small">Review (optional)</label>
        <textarea id="your-review" className="form-control mb-3" rows={3} value={review}
                  onChange={(e) => setReview(e.target.value)} />
        <div className="d-flex flex-wrap align-items-center gap-2">
          <button className="btn btn-accent" onClick={save} disabled={!loaded || busy || score === null}>
            {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {rating ? "Update rating" : "Save rating"}
          </button>
          {rating && (
            <button className="btn btn-outline-danger" onClick={() => setConfirmRemove(true)} disabled={busy}>
              Remove rating
            </button>
          )}
          {rating && (
            <small className="text-secondary">
              You rated this {rating.rating}/10 on {new Date(rating.createdAt).toLocaleDateString()}
            </small>
          )}
        </div>
        {message && (
          <div className={`alert alert-${message.ok ? "success" : "danger"} py-2 mt-3 mb-0`}
               role={message.ok ? "status" : "alert"}>{message.text}</div>
        )}
      </div>
      <ConfirmDialog
        show={confirmRemove}
        title="Remove your rating?"
        confirmLabel="Remove rating"
        onConfirm={remove}
        onClose={() => setConfirmRemove(false)}
      >
        Your rating of this title, and your review if you wrote one, will be deleted.
      </ConfirmDialog>
    </section>
  );
}
