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

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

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
    try {
      await updateRating(userId, idFromUrl(r.title.url), {
        rating: draftRating,
        review: draftReview.trim() || null, // null keeps the old review (see the API's UpdateRatingDto)
      });
      setEditing(null);
      setReload((n) => n + 1);
    } catch (err) {
      setError(errorText(err, "Could not save the rating."));
    }
  }

  async function handleRemove(r: RatingDto) {
    if (!window.confirm(`Remove your rating of "${r.title.title}"?`)) return;
    try {
      await deleteRating(userId, idFromUrl(r.title.url));
      if (page?.items.length === 1 && currentPage > 1) setPage(currentPage - 1);
      else setReload((n) => n + 1);
    } catch (err) {
      setError(errorText(err, "Could not remove the rating."));
    }
  }

  return (
    <>
      <h1>My ratings</h1>

      {error && <p role="alert">{error}</p>}
      {!page && !error && <p role="status">Loading…</p>}
      {page && page.items.length === 0 && <p>You have not rated any titles yet.</p>}

      <ul>
        {page?.items.map((r) => (
          <li key={r.url}>
            <Link to={`/titles/${idFromUrl(r.title.url)}`}>{r.title.title}</Link>

            {editing === r.url ? (
              <>
                <label>
                  Rating
                  <select value={draftRating} onChange={(e) => setDraftRating(Number(e.target.value))}>
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Review
                  <textarea value={draftReview} onChange={(e) => setDraftReview(e.target.value)} />
                </label>
                <button onClick={() => saveEdit(r)}>Save</button>
                <button onClick={() => setEditing(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span aria-label={`Rated ${r.rating} out of 10`}>★ {r.rating}/10</span>
                {r.review && <p>{r.review}</p>}
                <time dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleDateString()}</time>
                <button onClick={() => startEdit(r)}>Edit</button>
                <button onClick={() => handleRemove(r)}>Remove</button>
              </>
            )}
          </li>
        ))}
      </ul>

      <Pagination
        currentPage={currentPage}
        perPage={perPage}
        hasNext={page?.next != null}
        onPageChange={setPage}
        onPerPageChange={setPerPage}
      />

      {recs.length > 0 && (
        <section>
          <h2>Recommendations</h2>
          <div className="card-row">
            {recs.map((t) => <TitleCard key={t.url} title={t} />)}
          </div>
        </section>
      )}
    </>
  );
}