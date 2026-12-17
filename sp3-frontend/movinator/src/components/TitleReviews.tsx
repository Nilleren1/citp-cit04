import { useCallback } from "react";
import { useLinkedPage } from "../hooks/useLinkedPage.ts";
import { getTitleRatings } from "../services/ratings.ts";

/** What other users rated this title, with their reviews. */
export default function TitleReviews({ tconst, refresh }: { tconst: string; refresh: number }) {
  const load = useCallback((url?: string) => getTitleRatings(tconst, url), [tconst]);
  const { page, error, goNext, goPrev } = useLinkedPage(load, refresh);

  return (
    <section className="card h-100">
      <div className="card-header section-title">Ratings and reviews</div>
      {error && <div className="alert alert-danger m-3 mb-0 py-2" role="alert">{error}</div>}
      {!page && !error && <div className="p-3"><div className="spinner-border spinner-border-sm" role="status" /></div>}
      {page?.items.length === 0 && <p className="text-secondary p-3 mb-0">No ratings yet. Be the first!</p>}
      <ul className="list-group list-group-flush">
        {page?.items.map((r) => (
          <li key={r.url} className="list-group-item">
            <div className="d-flex justify-content-between">
              <span className="fw-semibold">{r.user.username}</span>
              <span>
                <span style={{ color: "var(--accent)" }}>★</span> {r.rating}
                <small className="text-secondary"> · {new Date(r.createdAt).toLocaleDateString()}</small>
              </span>
            </div>
            {r.review && <p className="small mb-0 mt-1">{r.review}</p>}
          </li>
        ))}
      </ul>
      {page && (page.prev || page.next) && (
        <div className="card-footer d-flex justify-content-between">
          <button className="btn btn-sm btn-outline-secondary" onClick={goPrev} disabled={!page.prev}>Previous</button>
          <button className="btn btn-sm btn-outline-secondary" onClick={goNext} disabled={!page.next}>Next</button>
        </div>
      )}
    </section>
  );
}