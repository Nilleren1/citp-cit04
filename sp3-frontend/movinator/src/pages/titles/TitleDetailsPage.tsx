import "./TitleDetailsPage.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ApiError, idFromUrl } from "../../services/api.ts";
import { getTitle } from "../../services/titles.ts";
import type { TitleDto } from "../../../../../sp2-backend/src/dto/types.ts";

/** What a request gave, the title or an error, and which request it was. */
type Result =
  | { request: string; title: TitleDto }
  | { request: string; error: string; notFound: boolean };

/** "1994", "2008–2013" for a series that has ended, or "Unknown year". */
function years(title: TitleDto): string {
  if (title.startYear === null) return "Unknown year";
  if (title.endYear === null) return String(title.startYear);
  return `${title.startYear}–${title.endYear}`;
}

/** "2h 22m", "2h", or "45m" under an hour. */
function runtime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** "1 vote" or "2,345,678 votes". */
function votes(count: number): string {
  return `${count.toLocaleString("en")} ${count === 1 ? "vote" : "votes"}`;
}

/** One title, at /titles/:tconst. */
export default function TitleDetailsPage() {
  // The route only matches with a tconst, so the fallback is only there for TypeScript.
  const { tconst = "" } = useParams();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  // Includes tconst: going from one title to another keeps this component mounted,
  // so without it the old title would stay on screen.
  const request = `${tconst}/${attempt}`;
  const current = result?.request === request ? result : null;

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const title = await getTitle(tconst);
        if (!ignore) setResult({ request, title });
      } catch (err) {
        if (ignore) return;
        setResult({
          request,
          error:
            err instanceof Error
              ? err.message
              : "Something went wrong loading the title.",
          notFound: err instanceof ApiError && err.status === 404,
        });
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [request, tconst]);

  if (current === null) return <p role="status">Loading…</p>;

  if ("error" in current) {
    // Trying again will not make the title exist, so this offers a way out instead of a button.
    if (current.notFound) {
      return (
        <>
          <h1>Title not found</h1>
          <p>There is no title with the id {tconst}.</p>
          <Link to="/titles">Browse titles</Link>
        </>
      );
    }
    return (
      <>
        <p role="alert">{current.error}</p>
        <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>
      </>
    );
  }

  const { title } = current;

  return (
    <article className="title-details">
      <div className="title-details-hero">
        <div className="title-details-poster">
          {title.poster !== null ? (
            <img src={title.poster} alt={`Poster for ${title.title}`} />
          ) : (
            <span>No poster</span>
          )}
        </div>

        <div className="title-details-info">
          <h1>{title.title}</h1>
          {title.originalTitle !== null &&
            title.originalTitle !== title.title && (
              <p className="title-details-original">
                Original title: {title.originalTitle}
              </p>
            )}
          <p>
            {years(title)} · {title.type}
            {title.runtimeMinutes !== null &&
              ` · ${runtime(title.runtimeMinutes)}`}
          </p>
          {title.genres.length > 0 && (
            <ul className="title-details-genres" aria-label="Genres">
              {title.genres.map((genre) => (
                <li key={genre}>{genre}</li>
              ))}
            </ul>
          )}
          <p className="title-details-rating">
            {title.averageRating !== null ? (
              <>
                <span className="title-details-star" aria-hidden="true">
                  ★
                </span>
                <span className="visually-hidden">Rating </span>
                <strong>{title.averageRating.toFixed(1)}</strong>
                <span>/ 10</span>
                <span className="title-details-votes">
                  {votes(title.numVotes ?? 0)}
                </span>
              </>
            ) : (
              "No rating"
            )}
          </p>
          {title.plot !== null && (
            <p className="title-details-plot">{title.plot}</p>
          )}
        </div>
      </div>

      {/* Only the first 10 credits; the full list is at /titles/:tconst/cast. */}
      <section className="title-details-cast">
        <h2>Cast and crew</h2>
        {title.cast.length === 0 ? (
          <p>No cast listed.</p>
        ) : (
          <ul>
            {title.cast.map((member) => (
              // A person can have several credits in one title, e.g. director and writer.
              <li key={`${member.url}/${member.workedOn.category}`}>
                <Link to={`/persons/${idFromUrl(member.url)}`}>
                  {member.name}
                </Link>
                <span>
                  {/* Categories come as e.g. "archive_footage". */}
                  <span className="title-details-category">
                    {member.workedOn.category.replaceAll("_", " ")}
                  </span>
                  {member.workedOn.characters.length > 0 &&
                    ` as ${member.workedOn.characters.join(" / ")}`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
