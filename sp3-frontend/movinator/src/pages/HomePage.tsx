import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { TitleDto, TitleSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import { ErrorState, Loading } from "../components/States.tsx";
import TitleBookmarkButtons from "../components/TitleBookmarkButtons.tsx";
import TitleCard from "../components/TitleCard.tsx";
import { useAuth } from "../helpers/auth-context.tsx";
import { errorText } from "../helpers/errors.ts";
import { formatRuntime, formatVotes } from "../helpers/format.tsx";
import { idFromUrl } from "../helpers/ids.ts";
import { getTitle, getTitles } from "../services/titles.ts";
import { getRecommendations } from "../services/users.ts";

type Basis = "bookmarks" | "ratings";

/** One slide of the carousel: a title with its details and the bookmark buttons. */
function FeaturedTitle({ title }: { title: TitleDto }) {
  const tconst = idFromUrl(title.url);
  const director = title.cast.find((c) => c.workedOn.category === "director");

  return (
    <article className="row g-4 align-items-start">
      <div className="col-md-4 col-lg-3">
        {title.poster ? (
          <img
            src={title.poster}
            alt={`Poster of ${title.title}`}
            className="w-100 rounded"
            style={{ aspectRatio: "2 / 3", objectFit: "cover" }}
          />
        ) : (
          <div
            className="w-100 rounded bg-body-secondary d-flex align-items-center justify-content-center text-secondary"
            style={{ aspectRatio: "2 / 3" }}
          >
            No poster
          </div>
        )}
      </div>

      <div className="col-md-8 col-lg-9">
        <p className="eyebrow mb-1">{title.type} · {title.startYear ?? "–"}</p>
        <h2 className="display-5 mb-2 title-clamp" style={{ minHeight: "2.5em" }}>
          <Link to={`/titles/${tconst}`} className="text-reset text-decoration-none">
            {title.title}
          </Link>
        </h2>
        <p className="small text-secondary mb-3">
          {formatRuntime(title.runtimeMinutes)}
          {title.genres.length > 0 && ` · ${title.genres.join(", ")}`}
          {director && ` · Directed by ${director.name}`}
        </p>
        {title.plot && <p className="mb-3 plot-clamp">{title.plot}</p>}

        <div className="card d-inline-block">
          <div className="card-body py-2 px-3">
            <div className="small text-secondary text-uppercase">IMDb rating</div>
            <div>
              <span className="fs-4">{title.averageRating ?? "–"}</span>{" "}
              <small className="text-secondary">/ 10</small>
            </div>
            <small className="text-secondary">{formatVotes(title.numVotes)} votes</small>
          </div>
        </div>

        <TitleBookmarkButtons titleUrl={title.url} />
      </div>
    </article>
  );
}

/** Recommendations for the logged-in user. Renders nothing for logged-out visitors. */
function Recommendations() {
  const { session } = useAuth();
  const [basis, setBasis] = useState<Basis>("bookmarks");

  if (!session) return null;

  return (
    <section className="mt-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="section-title mb-0">Recommended for you</h2>
        <div className="btn-group btn-group-sm" role="group" aria-label="Base recommendations on">
          <button
            className={`btn ${basis === "bookmarks" ? "btn-accent" : "btn-outline-secondary"}`}
            onClick={() => setBasis("bookmarks")}
            aria-pressed={basis === "bookmarks"}
          >
            Your bookmarks
          </button>
          <button
            className={`btn ${basis === "ratings" ? "btn-accent" : "btn-outline-secondary"}`}
            onClick={() => setBasis("ratings")}
            aria-pressed={basis === "ratings"}
          >
            Your ratings
          </button>
        </div>
      </div>
      {/* The key starts the list over for another basis: a spinner, not the other basis's titles. */}
      <RecommendationList key={`${session.userId}/${basis}`} userId={session.userId} basis={basis} />
    </section>
  );
}

function RecommendationList({ userId, basis }: { userId: string; basis: Basis }) {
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

/** What the front page loaded, or why it could not, and for which try. */
type Result =
  | { attempt: number; featured: TitleDto[]; topRated: TitleSummaryDto[] }
  | { attempt: number; error: string };

export default function HomePage() {
  const [active, setActive] = useState(0);
  // Counts "Try again" clicks; each one runs the effect again.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  // Loading until the result is for this try.
  const current = result?.attempt === attempt ? result : null;

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [movies, top] = await Promise.all([
          getTitles({ type: "movie", sort: "rating", limit: 4 }),
          getTitles({ sort: "rating", limit: 8 }),
        ]);
        // The list only has summaries: the carousel needs plot, genres, cast and votes.
        const featured = await Promise.all(movies.items.map((t) => getTitle(idFromUrl(t.url))));
        if (!ignore) setResult({ attempt, featured, topRated: top.items });
      } catch (err) {
        if (!ignore) setResult({ attempt, error: errorText(err, "Could not load the front page.") });
      }
    }
    load();
    return () => { ignore = true; };
  }, [attempt]);

  const featured = current !== null && "featured" in current ? current.featured : [];
  const topRated = current !== null && "topRated" in current ? current.topRated : [];

  return (
    <div className="container-lg px-4 py-4">
      <h1 className="visually-hidden">Discover</h1>

      {current === null && <Loading page />}
      {current !== null && "error" in current && (
        <ErrorState message={current.error} onRetry={() => setAttempt((n) => n + 1)} />
      )}

      {featured.length > 0 && (
        <section aria-label="Featured titles">
          {/* The key gives each title its own bookmark buttons, so they never show another title's list. */}
          <FeaturedTitle key={featured[active].url} title={featured[active]} />
          <div className="d-flex justify-content-center gap-2 my-4">
            {featured.map((t, i) => (
              <button
                key={t.url}
                onClick={() => setActive(i)}
                aria-label={`Show ${t.title}`}
                aria-current={i === active}
                className="p-0 border-0 rounded-circle"
                style={{
                  width: 10,
                  height: 10,
                  background: i === active ? "var(--bs-emphasis-color)" : "var(--bs-secondary-color)",
                }}
              />
            ))}
          </div>
        </section>
      )}

      {topRated.length > 0 && (
        <section className="mt-5">
          <div className="d-flex justify-content-between align-items-baseline mb-3">
            <h2 className="section-title mb-0">Top rated</h2>
            <Link to="/titles" className="small text-decoration-none">See all</Link>
          </div>
          <div className="card-row">
            {topRated.map((t) => <TitleCard key={t.url} title={t} />)}
          </div>
        </section>
      )}

      <Recommendations />
    </div>
  );
}
