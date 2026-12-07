import { useEffect, useState } from "react";
import TitleCard from "../components/TitleCard.tsx";
import { getTitles } from "../services/titles.ts";
import type { Page, TitleSummaryDto } from "../types.ts";

/** The list of titles, one page at a time. */
export default function TitlesPage() {
  // The page to load. undefined is the first page; after that it is a next or prev link.
  const [url, setUrl] = useState<string>();
  // Counts "Try again" clicks. The url stays the same then, so it would not run the effect again.
  const [attempt, setAttempt] = useState(0);
  const [page, setPage] = useState<Page<TitleSummaryDto> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Set by the cleanup when a newer request starts, so a slow old response is not shown.
    let ignore = false;

    async function load() {
      try {
        const result = await getTitles(url);
        if (ignore) return;
        setPage(result);
        setLoading(false);
      } catch (err) {
        if (ignore) return;
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong loading titles.",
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
    <main>
      <h1>Movinator</h1>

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
            page.items.map((title) => (
              <TitleCard key={title.url} title={title} />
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
    </main>
  );
}
