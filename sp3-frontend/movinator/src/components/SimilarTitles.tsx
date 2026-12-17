import { useEffect, useState } from "react";
import type { TitleSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import { getSimilarTitles } from "../services/titles.ts";
import TitleCard from "./TitleCard.tsx";
import { errorText } from "../helpers/errors.ts";
import { ErrorState, Loading } from "./States.tsx";

export default function SimilarTitles({ tconst }: { tconst: string }) {
  const [titles, setTitles] = useState<TitleSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // No reset to null here: the details page shows a spinner while it loads another title,
  // which unmounts this, so it always starts empty.
  useEffect(() => {
    let ignore = false;
    getSimilarTitles(tconst)
      .then((p) => { if (!ignore) setTitles(p.items.slice(0, 6)); })
      .catch((err) => { if (!ignore) setError(errorText(err, "Could not load similar titles.")); });
    return () => { ignore = true; };
  }, [tconst]);

  return (
    <section>
      <h2 className="section-title mb-3">Similar titles</h2>
      {error && <ErrorState message={error} />}
      {!titles && !error && <Loading />}
      {titles?.length === 0 && <p className="text-secondary">No similar titles found.</p>}
      <div className="card-row">
        {titles?.map((t) => <TitleCard key={t.url} title={t} />)}
      </div>
    </section>
  );
}