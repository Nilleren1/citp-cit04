import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Page, RatingDto, TitleSummaryDto } from "../../../../../sp2-backend/src/dto/types.ts";
import { Pagination } from "../../components/Pagination/Pagination.tsx";
import TitleCard from "../../components/TitleCard.tsx";
import { useAuth } from "../../helpers/auth-context.tsx";
import { usePaging } from "../../hooks/usePaging.ts";
import { idFromUrl } from "../../helpers/ids.ts";
import { deleteRating, getUserRatings, updateRating } from "../../services/ratings.ts";
import { getRecommendations } from "../../services/users.ts";
import { errorText } from "../../helpers/errors.ts";
import { ErrorState, Loading } from "../../components/States.tsx";
import ConfirmDialog from "../../components/ConfirmDialog.tsx";

export default function RatingsPage() {
  const { session } = useAuth();
  const userId = session!.userId;
  const { currentPage, perPage, offset, setPage, setPerPage } = usePaging();

  const [page, setPageData] = useState<Page<RatingDto> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const [editing, setEditing] = useState<string | null>(null); // url of the rating being edited
  const [draftRating, setDraftRating] = useState(5);
  const [draftReview, setDraftReview] = useState("");
  // While a change is saved: the buttons are off, so a second click can't send it twice.
  const [busy, setBusy] = useState(false);
  // The rating the "Remove your rating?" dialog asks about. It stays set while the dialog
  // closes, so the dialog's text does not go blank during the fade-out.
  const [toRemove, setToRemove] = useState<RatingDto | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [recs, setRecs] = useState<TitleSummaryDto[]>([]);

  useEffect(() => {
    let ignore = false;
    getUserRatings(userId, perPage, offset)
      .then((p) => { if (!ignore) { setPageData(p); setError(null); } })
      .catch((err) => { if (!ignore) setError(errorText(err, "Could not load your ratings.")); });
    return () => { ignore = true; };
  }, [userId, perPage, offset, reload]);

  // Recommendations are extra: if they fail, the page still works.
  useEffect(() => {
    let ignore = false;
    getRecommendations(userId, "ratings", 8)
      .then((p) => { if (!ignore) setRecs(p.items); })
      .catch(() => { if (!ignore) setRecs([]); });
    return () => { ignore = true; };
  }, [userId, reload]);

  function startEdit(r: RatingDto) {
    setEditing(r.url);
    setDraftRating(r.rating);
    setDraftReview(r.review ?? "");
  }

  async function saveEdit(r: RatingDto) {
    setError(null);
    setBusy(true);
    try {
      await updateRating(userId, idFromUrl(r.title.url), {
        rating: draftRating,
        review: draftReview.trim() || null, // null keeps the old review (see the API's UpdateRatingDto)
      });
      setEditing(null);
      setReload((n) => n + 1);
    } catch (err) {
      setError(errorText(err, "Could not save the rating."));
    } finally {
      setBusy(false);
    }
  }

  function askRemove(r: RatingDto) {
    setToRemove(r);
    setConfirmOpen(true);
  }

  async function handleRemove(r: RatingDto) {
    setError(null);
    setBusy(true);
    try {
      await deleteRating(userId, idFromUrl(r.title.url));
      if (page?.items.length === 1 && currentPage > 1) setPage(currentPage - 1);
      else setReload((n) => n + 1);
    } catch (err) {
      setError(errorText(err, "Could not remove the rating."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 960 }}>
      <p className="eyebrow mb-1">Your library</p>
      <h1 className="h2 mb-4">My ratings</h1>

      {error && <ErrorState message={error} />}
      {!page && !error && <Loading label="Loading your ratings…" />}
      {page && page.items.length === 0 && (
        <p className="text-secondary">You have not rated any titles yet.</p>
      )}

      {page && page.items.length > 0 && (
        <ul className="list-group mb-3">
          {page.items.map((r) => (
            <li key={r.url} className="list-group-item">
              {editing === r.url ? (
                <div className="row g-2 align-items-end">
                  <div className="col-auto">
                    <label className="form-label small" htmlFor={`rating-${r.url}`}>Rating</label>
                    <select id={`rating-${r.url}`} className="form-select" value={draftRating}
                      onChange={(e) => setDraftRating(Number(e.target.value))}>
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col">
                    <label className="form-label small" htmlFor={`review-${r.url}`}>Review</label>
                    <textarea id={`review-${r.url}`} className="form-control" rows={2}
                      value={draftReview} onChange={(e) => setDraftReview(e.target.value)} />
                  </div>
                  <div className="col-auto d-flex gap-2">
                    <button className="btn btn-accent" onClick={() => saveEdit(r)} disabled={busy}>Save</button>
                    <button className="btn btn-outline-secondary" onClick={() => setEditing(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <Link to={`/titles/${idFromUrl(r.title.url)}`} className="fw-semibold text-decoration-none">
                      {r.title.title}
                    </Link>
                    {r.review && <p className="mb-1 mt-1 small">{r.review}</p>}
                    <div className="small text-secondary">
                      Rated <time dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleDateString()}</time>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3 flex-shrink-0">
                    <span className="fs-5" aria-label={`Rated ${r.rating} out of 10`}>
                      <span style={{ color: "var(--accent)" }}>★</span> {r.rating}
                      <small className="text-secondary">/10</small>
                    </span>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(r)} disabled={busy}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => askRemove(r)} disabled={busy}>Remove</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Pagination
        currentPage={currentPage}
        perPage={perPage}
        hasNext={page?.next != null}
        onPageChange={setPage}
        onPerPageChange={setPerPage}
      />

      {recs.length > 0 && (
        <section className="mt-5">
          <h2 className="section-title mb-3">Recommendations</h2>
          <div className="card-row">
            {recs.map((t) => <TitleCard key={t.url} title={t} />)}
          </div>
        </section>
      )}

      <ConfirmDialog
        show={confirmOpen}
        title="Remove your rating?"
        confirmLabel="Remove rating"
        onConfirm={() => { if (toRemove) handleRemove(toRemove); }}
        onClose={() => setConfirmOpen(false)}
      >
        Your rating of <strong className="text-body">{toRemove?.title.title}</strong>, and your
        review if you wrote one, will be deleted.
      </ConfirmDialog>
    </div>
  );
}