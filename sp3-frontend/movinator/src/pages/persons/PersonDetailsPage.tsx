import "../DetailsPage.css";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import BackButton from "../../components/BackButton.tsx";
import ImageFor from "../../components/ImageFor.tsx";
import TitleCard from "../../components/TitleCard.tsx";
import { ApiError } from "../../services/api.ts";
import { getPerson } from "../../services/persons.ts";
import { getTitles } from "../../services/titles.ts";
import type {
  PersonDto,
  TitleSummaryDto,
} from "../../../../../sp2-backend/src/dto/types.ts";
import CoStars from "../../components/CoStars.tsx";
import PersonFollowButton from "../../components/PersonFollowButton.tsx";
import PersonKeywords from "../../components/PersonKeywords.tsx";
import { errorText } from "../../helpers/errors.ts";
import { Loading, PageMessage } from "../../components/States.tsx";

/** What a request gave, the person and their titles or an error, and which request it was. */
type Result =
  | { request: string; person: PersonDto; titles: TitleSummaryDto[] }
  | { request: string; error: string; notFound: boolean };

/** "1930–2020", "Born 1930", "Died 2020", or null when neither year is known. */
function years(person: PersonDto): string | null {
  const { birthYear, deathYear } = person;
  if (birthYear === null)
    return deathYear === null ? null : `Died ${deathYear}`;
  return deathYear === null ? `Born ${birthYear}` : `${birthYear}–${deathYear}`;
}

/** "1 title", "42 titles", "2,345,678 votes". */
function count(n: number, word: string): string {
  return `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
}

/** One person, at /persons/:nconst. */
export default function PersonDetailsPage() {
  const { nconst = "" } = useParams();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const request = `${nconst}/${attempt}`;
  const current = result?.request === request ? result : null;

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        // The person has no list of titles, so they come from /titles?cast=, at the same time.
        const [person, titles] = await Promise.all([
          getPerson(nconst),
          getTitles({ cast: nconst, sort: "rating", limit: 12 }),
        ]);
        if (!ignore) setResult({ request, person, titles: titles.items });
      } catch (err) {
        if (ignore) return;
        setResult({
          request,
          error: errorText(err, "Something went wrong loading the person."),
          // A 400 is an id in the wrong format (e.g. a typo in the url): that can't exist either.
          notFound: err instanceof ApiError && (err.status === 404 || err.status === 400),
        });
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [request, nconst]);

  if (current === null) return <Loading label="Loading person…" page />;

  if ("error" in current) {
    if (current.notFound) {
      return (
        <PageMessage
          eyebrow="404"
          title="Person not found"
          action={<Link to="/persons" className="btn btn-accent">Browse people</Link>}
        >
          There is no person with the id <code>{nconst}</code>.
        </PageMessage>
      );
    }
    return (
      <PageMessage
        eyebrow="Something went wrong"
        title="Could not load the person"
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

  const { person, titles } = current;
  const lifespan = years(person);

  return (
    <article className="details">
      <BackButton fallback="/persons" />
      <div className="details-hero">
        <div className="details-poster">
          <ImageFor nconst={nconst} name={person.name} />
        </div>

        <div className="details-info">
          <h1>{person.name}</h1>
          {lifespan !== null && <p>{lifespan}</p>}
          {person.professions.length > 0 && (
            <ul className="details-tags" aria-label="Professions">
              {person.professions.map((profession) => (
                // Professions come as e.g. "production_designer".
                <li key={profession} className="details-category">
                  {profession.replaceAll("_", " ")}
                </li>
              ))}
            </ul>
          )}
          <p className="details-rating">
            {person.rating !== null ? (
              <>
                <span className="details-star" aria-hidden="true">
                  ★
                </span>
                <span className="visually-hidden">Rating </span>
                <strong>{person.rating.rating.toFixed(1)}</strong>
                <span>/ 10</span>
                <span className="details-votes">
                  {count(person.rating.numVotes, "vote")} across{" "}
                  {count(person.rating.numTitles, "title")}
                </span>
              </>
            ) : (
              "No rating"
            )}
          </p>
          <PersonFollowButton personUrl={person.url} />
        </div>
      </div>

      <section className="details-section">
        <h2>Known for</h2>
        {titles.length === 0 ? (
          <p>No titles listed.</p>
        ) : (
          <div className="card-grid">
            {titles.map((title) => (
              <TitleCard key={title.url} title={title} />
            ))}
          </div>
        )}
      </section>
      <CoStars nconst={nconst} />
      <PersonKeywords nconst={nconst} />
    </article>
  );
}
