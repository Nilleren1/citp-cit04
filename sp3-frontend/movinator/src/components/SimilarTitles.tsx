import { useEffect, useState } from "react";
import type { TitleSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import { getSimilarTitles } from "../services/titles.ts";
import TitleCard from "./TitleCard.tsx";

export default function SimilarTitles({ tconst }: { tconst: string }) {
  const [titles, setTitles] = useState<TitleSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTitles(null);
    setError(null);
    let ignore = false;
    getSimilarTitles(tconst)
      .then((p) => { if (!ignore) setTitles(p.items.slice(0, 6)); })
      .catch((err) => { if (!ignore) setError(err instanceof Error ? err.message : "Could not load similar titles."); });
    return () => { ignore = true; };
  }, [tconst]);

  return (
    <section>
      <h2 className="section-title mb-3">Similar titles</h2>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!titles && !error && <div className="spinner-border spinner-border-sm" role="status" />}
      {titles?.length === 0 && <p className="text-secondary">No similar titles found.</p>}
      <div className="card-row">
        {titles?.map((t) => <TitleCard key={t.url} title={t} />)}
      </div>
    </section>
  );
}