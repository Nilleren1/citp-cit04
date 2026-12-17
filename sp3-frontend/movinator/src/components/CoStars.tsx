import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useLinkedPage } from "../hooks/useLinkedPage.ts";
import { idFromUrl } from "../services/api.ts";
import { getCoPlayers } from "../services/persons.ts";
import ImageFor from "./ImageFor.tsx";

type Sort = "frequency" | "popularity";

function CoStarList({ nconst, sort }: { nconst: string; sort: Sort }) {
  const load = useCallback((url?: string) => getCoPlayers(nconst, sort, url), [nconst, sort]);
  const { page, error, goNext, goPrev } = useLinkedPage(load, 0);

  return (
    <>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!page && !error && <div className="spinner-border spinner-border-sm" role="status" />}
      {page?.items.length === 0 && <p className="text-secondary">No co-stars found.</p>}
      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3">
        {page?.items.slice(0, 6).map((c) => (
          <div className="col text-center" key={c.url}>
            <div className="costar-photo mx-auto mb-2"><ImageFor nconst={idFromUrl(c.url)} name={c.name} /></div>
            <Link to={`/persons/${idFromUrl(c.url)}`} className="text-decoration-none d-block">{c.name}</Link>
            <small className="text-secondary">
              {c.titleCount} {c.titleCount === 1 ? "title" : "titles"} together
            </small>
          </div>
        ))}
      </div>
      {page && (page.prev || page.next) && (
        <div className="d-flex gap-2 mt-3">
          <button className="btn btn-sm btn-outline-secondary" onClick={goPrev} disabled={!page.prev}>Previous</button>
          <button className="btn btn-sm btn-outline-secondary" onClick={goNext} disabled={!page.next}>Next</button>
        </div>
      )}
    </>
  );
}

export default function CoStars({ nconst }: { nconst: string }) {
  const [sort, setSort] = useState<Sort>("frequency");

  return (
    <section className="details-section">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Co-stars</h2>
        <div className="btn-group btn-group-sm" role="group" aria-label="Sort co-stars">
          <button className={`btn ${sort === "frequency" ? "btn-accent" : "btn-outline-secondary"}`}
                  aria-pressed={sort === "frequency"} onClick={() => setSort("frequency")}>Most frequent</button>
          <button className={`btn ${sort === "popularity" ? "btn-accent" : "btn-outline-secondary"}`}
                  aria-pressed={sort === "popularity"} onClick={() => setSort("popularity")}>Most popular</button>
        </div>
      </div>
      <CoStarList key={sort} nconst={nconst} sort={sort} />
    </section>
  );
}