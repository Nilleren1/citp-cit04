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
    <article>
      {title.poster ? <img src={title.poster} alt={`Poster of ${title.title}`} width={240} /> : <div>No poster</div>}
      <div>
        <p>{title.type} · {title.startYear ?? "–"}</p>
        <h2><Link to={`/titles/${tconst}`}>{title.title}</Link></h2>
        <p>
          {formatRuntime(title.runtimeMinutes)}
          {title.genres.length > 0 && ` · ${title.genres.join(", ")}`}
          {director && ` · Directed by ${director.name}`}
        </p>
        {title.plot && <p>{title.plot}</p>}
        <p>
          IMDb rating: {title.averageRating ?? "–"} / 10 ({formatVotes(title.numVotes)} votes)
        </p>
        <button onClick={() => toggle("watchlist")} aria-pressed={bookmark?.list === "watchlist"}>
          {bookmark?.list === "watchlist" ? "✓ On your watchlist" : "+ Add to watchlist"}
        </button>
        <button onClick={() => toggle("watched")} aria-pressed={bookmark?.list === "watched"}>
          {bookmark?.list === "watched" ? "✓ Watched" : "Mark as watched"}
        </button>
        {error && <p role="alert">{error}</p>}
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
    <section>
      <h2>Recommended for you</h2>
      <div role="group" aria-label="Base recommendations on">
        <button onClick={() => setBasis("bookmarks")} aria-pressed={basis === "bookmarks"}>Your bookmarks</button>
        <button onClick={() => setBasis("ratings")} aria-pressed={basis === "ratings"}>Your ratings</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!titles && !error && <p role="status">Loading…</p>}
      {titles?.length === 0 && (
        <p>Nothing to recommend yet. Bookmark or rate a few titles and check back.</p>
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
    <>
      <h1>Discover</h1>
      {loading && <p role="status">Loading…</p>}
      {error && <p role="alert">{error}</p>}

      {featured.length > 0 && (
        <section aria-label="Featured titles">
          <FeaturedTitle key={featured[active].url} title={featured[active]} />
          <div>
            {featured.map((t, i) => (
              <button
                key={t.url}
                onClick={() => setActive(i)}
                aria-label={`Show ${t.title}`}
                aria-current={i === active}
              >
                {i === active ? "●" : "○"}
              </button>
            ))}
          </div>
        </section>
      )}

      {topRated.length > 0 && (
        <section>
          <h2>Top rated</h2>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {topRated.map((t) => <TitleCard key={t.url} title={t} />)}
          </div>
          <Link to="/titles">See all</Link>
        </section>
      )}

      <Recommendations />
    </>
  );
}