import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import type { BookmarkList, TitleBookmarkDto, TitleDto, TitleSummaryDto } from "../../../../sp2-backend/src/dto/types.ts";
import TitleCard from "../components/TitleCard.tsx";
import { useAuth } from "../helpers/auth-context.tsx";
import { formatRuntime, formatVotes } from "../helpers/format.tsx";
import { idFromUrl } from "../helpers/ids.ts";
import { ApiError } from "../services/api.ts";
import { addTitleBookmark, getTitleBookmark, removeTitleBookmark, updateTitleBookmark } from "../services/bookmarks.ts";
import { getTitle, getTitles } from "../services/titles.ts";
import { getRecommendations } from "../services/users.ts";

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/** One slide of the carousel: a title with its details and the bookmark buttons. */
function FeaturedTitle({ title }: { title: TitleDto }) {
  const { session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const tconst = idFromUrl(title.url);

  const [bookmark, setBookmark] = useState<TitleBookmarkDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Which list the logged-in user has this title in (a 404 means none).
  useEffect(() => {
    if (!session) {
      setBookmark(null);
      return;
    }
    let ignore = false;
    getTitleBookmark(session.userId, tconst)
      .then((b) => { if (!ignore) setBookmark(b); })
      .catch((err) => {
        if (ignore) return;
        setBookmark(null);
        if (!(err instanceof ApiError && err.status === 404)) setError(errorText(err, "Could not load your bookmark."));
      });
    return () => { ignore = true; };
  }, [session, tconst]);

  /** Puts the title in list, moves it there, or removes it if it is already in that list. */
  async function toggle(list: BookmarkList) {
    if (!session) {
      navigate("/login", { state: { from: location } });
      return;
    }
    setError(null);
    try {
      if (bookmark?.list === list) {
        await removeTitleBookmark(session.userId, tconst);
        setBookmark(null);
      } else if (bookmark) {
        setBookmark(await updateTitleBookmark(session.userId, tconst, { list }));
      } else {
        setBookmark(await addTitleBookmark(session.userId, { title: title.url, list }));
      }
    } catch (err) {
      setError(errorText(err, "Could not update your bookmark."));
    }
  }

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

        <div className="card d-inline-block mb-3">
          <div className="card-body py-2 px-3">
            <div className="small text-secondary text-uppercase">IMDb rating</div>
            <div>
              <span className="fs-4">{title.averageRating ?? "–"}</span>{" "}
              <small className="text-secondary">/ 10</small>
            </div>
            <small className="text-secondary">{formatVotes(title.numVotes)} votes</small>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-accent"
            onClick={() => toggle("watchlist")}
            aria-pressed={bookmark?.list === "watchlist"}
          >
            {bookmark?.list === "watchlist" ? "✓ On your watchlist" : "+ Add to watchlist"}
          </button>
          <button
            className="btn btn-outline-secondary"
            onClick={() => toggle("watched")}
            aria-pressed={bookmark?.list === "watched"}
          >
            {bookmark?.list === "watched" ? "✓ Watched" : "Mark as watched"}
          </button>
        </div>
        {error && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{error}</div>}
      </div>
    </article>
  );
}

/** Recommendations for the logged-in user. Renders nothing for logged-out visitors. */
function Recommendations() {
  const { session } = useAuth();
  const userId = session?.userId;
  const [basis, setBasis] = useState<"bookmarks" | "ratings">("bookmarks");
  const [titles, setTitles] = useState<TitleSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let ignore = false;
    setTitles(null);
    setError(null);
    getRecommendations(userId, basis, 8)
      .then((p) => { if (!ignore) setTitles(p.items); })
      .catch((err) => { if (!ignore) setError(errorText(err, "Could not load recommendations.")); });
    return () => { ignore = true; };
  }, [userId, basis]);

  if (!userId) return null;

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
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!titles && !error && <div className="spinner-border spinner-border-sm" role="status" />}
      {titles?.length === 0 && (
        <p className="text-secondary">Nothing to recommend yet. Bookmark or rate a few titles and check back.</p>
      )}
      <div className="card-row">
        {titles?.map((t) => <TitleCard key={t.url} title={t} />)}
      </div>
    </section>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState<TitleDto[]>([]);
  const [topRated, setTopRated] = useState<TitleSummaryDto[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const [movies, top] = await Promise.all([
          getTitles({ type: "movie", sort: "rating", limit: 4 }),
          getTitles({ sort: "rating", limit: 8 }),
        ]);
        // The list only has summaries: the carousel needs plot, genres, cast and votes.
        const details = await Promise.all(movies.items.map((t) => getTitle(idFromUrl(t.url))));
        if (ignore) return;
        setFeatured(details);
        setTopRated(top.items);
      } catch (err) {
        if (!ignore) setError(errorText(err, "Could not load the front page."));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, []);

  return (
    <div className="container-lg px-4 py-4">
      <h1 className="visually-hidden">Discover</h1>

      {loading && <div className="spinner-border spinner-border-sm" role="status"><span className="visually-hidden">Loading…</span></div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      {featured.length > 0 && (
        <section aria-label="Featured titles">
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