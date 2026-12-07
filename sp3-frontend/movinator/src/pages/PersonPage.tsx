import { useEffect, useState } from "react";
import PersonCard from "../components/PersonCard";
import { getPersons } from "../services/persons";
import type { PersonSummaryDto, Page } from "../types";

export default function PersonPage() {
  const [url, setUrl] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  const [page, setPage] = useState<Page<PersonSummaryDto> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const result = await getPersons(url);
        if (ignore) return;
        setPage(result);
        setLoading(false);
      } catch (err) {
        if (ignore) return;
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong loading persons.",
        );
        setLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [url, attempt]);

  // Loading starts in the click handlers: the lint rules do not allow setting it in the effect.
  function startLoading() {
    setLoading(true);
    setError(null);
  }

  function goTo(link: string | null) {
    if (link === null) return;
    startLoading();
    setUrl(link);
  }

  function tryAgain() {
    startLoading();
    setAttempt((n) => n + 1);
  }

  return (
    <>
      {loading && <p role="status">Loading…</p>}
      {error !== null && (
        <>
          <p role="alert">{error}</p>
          <button onClick={tryAgain}>Try again</button>
        </>
      )}
      {page !== null && error === null && (
        <>
          {!loading &&
            page.items.map((person) => (
              <PersonCard key={person.url} person={person} />
            ))}
          <nav aria-label="Pages">
            <button
              onClick={() => goTo(page.prev)}
              disabled={page.prev === null}
            >
              Previous
            </button>{" "}
            <button
              onClick={() => goTo(page.next)}
              disabled={page.next === null}
            >
              Next
            </button>
          </nav>
        </>
      )}
    </>
  );
}
