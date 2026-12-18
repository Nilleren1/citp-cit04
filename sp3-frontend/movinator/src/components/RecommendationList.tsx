import { useEffect, useState } from "react";
import type { TitleSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import { errorText } from "../helpers/errors.ts";
import { getRecommendations } from "../services/users.ts";
import { ErrorState, Loading } from "./States.tsx";
import TitleCard from "./TitleCard.tsx";

export type Basis = "bookmarks" | "ratings";

/** Recommended titles for one user: a spinner while they load, then the cards. */
export function RecommendationList({ userId, basis }: { userId: string; basis: Basis }) {
  const [titles, setTitles] = useState<TitleSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    getRecommendations(userId, basis, 8)
      .then((p) => { if (!ignore) setTitles(p.items); })
      .catch((err) => { if (!ignore) setError(errorText(err, "Could not load recommendations.")); });
    return () => { ignore = true; };
  }, [userId, basis]);

  if (error) return <ErrorState message={error} />;
  if (!titles) return <Loading label="Finding titles for you…" />;
  if (titles.length === 0) {
    return <p className="text-secondary">Nothing to recommend yet. Bookmark or rate a few titles and check back.</p>;
  }
  return (
    <div className="card-row">
      {titles.map((t) => <TitleCard key={t.url} title={t} />)}
    </div>
  );
}

/** The recommendations section of the user pages: a heading and the list, with no switch. */
export default function RecommendationSection({ userId, basis }: { userId: string; basis: Basis }) {
  return (
    <section className="mt-5">
      <h2 className="section-title mb-3">Recommended for you</h2>
      <RecommendationList key={`${userId}/${basis}`} userId={userId} basis={basis} />
    </section>
  );
}