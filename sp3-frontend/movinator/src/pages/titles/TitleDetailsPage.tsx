import "../DetailsPage.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import BackButton from "../../components/BackButton.tsx";
import { ApiError, idFromUrl } from "../../services/api.ts";
import { getTitle } from "../../services/titles.ts";
import type { TitleDto } from "../../../../../sp2-backend/src/dto/types.ts";
import SimilarTitles from "../../components/SimilarTitles.tsx";
import TitleBookmarkButtons from "../../components/TitleBookmarkButtons.tsx";
import TitleReviews from "../../components/TitleReviews.tsx";
import YourRating from "../../components/Rating.tsx";
import ImageFor from "../../components/ImageFor.tsx";
import { errorText } from "../../helpers/errors.ts";
import { Loading, PageMessage } from "../../components/States.tsx";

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
  const [ratingsVersion, setRatingsVersion] = useState(0);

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
          error: errorText(err, "Something went wrong loading the title."),
          // A 400 is an id in the wrong format (e.g. a typo in the url): that can't exist either.
          notFound: err instanceof ApiError && (err.status === 404 || err.status === 400),
        });
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [request, tconst]);

  if (current === null) return <Loading label="Loading title…" page />;

  if ("error" in current) {
    // Trying again will not make the title exist, so this offers a way out instead of a button.
    if (current.notFound) {
      return (
        <PageMessage
          eyebrow="404"
          title="Title not found"
          action={<Link to="/titles" className="btn btn-accent">Browse titles</Link>}
        >
          There is no title with the id <code>{tconst}</code>.
        </PageMessage>
      );
    }
    return (
      <PageMessage
        eyebrow="Something went wrong"
        title="Could not load the title"
        alert
        action={
          <button type="button" className="btn btn-accent" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        }
      >
        {current.error}
      </PageMessage>
    );
  }

  const { title } = current;

  return (
    <article className="details">
      <BackButton fallback="/titles" />
      <div className="details-hero">
        <div className="details-poster">
          {title.poster !== null ? (
            <img src={title.poster} alt={`Poster for ${title.title}`} />
          ) : (
            <span>No poster</span>
          )}
        </div>

        <div className="details-info">
          <h1>{title.title}</h1>
          {title.originalTitle !== null &&
            title.originalTitle !== title.title && (
              <p className="details-original">
                Original title: {title.originalTitle}
              </p>
            )}
          <p>
            {years(title)} · {title.type}
            {title.runtimeMinutes !== null &&
              ` · ${runtime(title.runtimeMinutes)}`}
          </p>
          {title.genres.length > 0 && (
            <ul className="details-tags" aria-label="Genres">
              {title.genres.map((genre) => (
                <li key={genre}>{genre}</li>
              ))}
            </ul>
          )}
          <p className="details-rating">
            {title.averageRating !== null ? (
              <>
                <span className="details-star" aria-hidden="true">
                  ★
                </span>
                <span className="visually-hidden">Rating </span>
                <strong>{title.averageRating.toFixed(1)}</strong>
                <span>/ 10</span>
                <span className="details-votes">
                  {votes(title.numVotes ?? 0)}
                </span>
              </>
            ) : (
              "No rating"
            )}
          </p>
          {title.plot !== null && <p className="details-plot">{title.plot}</p>}
          <TitleBookmarkButtons titleUrl={title.url} />
        </div>
      </div>
      <div className="details-section">
        <YourRating
          titleUrl={title.url}
          onChange={() => setRatingsVersion((n) => n + 1)}
        />
      </div>

      {/* Only the first 10 credits; the full list is at /titles/:tconst/cast. */}
      <section className="details-section">
        <h2>Cast and crew</h2>
        {title.cast.length === 0 ? (
          <p>No cast listed.</p>
        ) : (
          <ul className="details-cast">
            {title.cast.map((member) => (
              // A person can have several credits in one title, e.g. director and writer,
              // or two roles in the same category, so the characters are part of the key too.
              <li
                key={`${member.url}/${member.workedOn.category}/${member.workedOn.characters.join("/")}`}
              >
                <div className="details-cast-photo">
                  <ImageFor nconst={idFromUrl(member.url)} name={member.name} />
                </div>
                <div className="details-cast-text">
                  <Link to={`/persons/${idFromUrl(member.url)}`}>
                    {member.name}
                  </Link>
                  <span>
                    {/* Categories come as e.g. "archive_footage". */}
                    <span className="details-category">
                      {member.workedOn.category.replaceAll("_", " ")}
                    </span>
                    {member.workedOn.characters.length > 0 &&
                      ` as ${member.workedOn.characters.join(" / ")}`}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="row g-4 details-section">
        <div className="col-lg-6">
          <TitleReviews tconst={tconst} refresh={ratingsVersion} />
        </div>
        <div className="col-lg-6">
          <SimilarTitles tconst={tconst} />
        </div>
      </div>
    </article>
  );
}
