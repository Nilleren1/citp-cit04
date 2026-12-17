import { useEffect, useState } from "react";
import { Pagination } from "../../components/Pagination/Pagination.tsx";
import TitleCard from "../../components/TitleCard.tsx";
import { usePaging } from "../../hooks/usePaging.ts";
import { getTitles } from "../../services/titles.ts";
import type {
  Page,
  TitleSummaryDto,
} from "../../../../../sp2-backend/src/dto/types.ts";

type TitlesPageProps = {
  /** Only titles of this type, e.g. "movie" or "tvSeries". All types when left out. */
  type?: string;
  heading?: string;
};

/** What a request gave, a page of titles or an error message, and which request it was. */
type Result =
  | { request: string; page: Page<TitleSummaryDto> }
  | { request: string; error: string };

/** The list of titles, one page at a time. The page and page size are in the url. */
export default function TitlesPage({
  type,
  heading = "Titles",
}: TitlesPageProps) {
  const { currentPage, perPage, offset, setPage, setPerPage } = usePaging();
  // Counts "Try again" clicks. The page stays the same then, so it would not run the effect again.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  // The request this page needs now. It is loading until the result is for this request,
  // which also covers the browser's back and forward buttons: they change the url, not a state here.
  const request = `${type ?? "all"}/${perPage}/${offset}/${attempt}`;
  const loading = result?.request !== request;
  const current = loading ? null : result;

  useEffect(() => {
    // Set by the cleanup when a newer request starts, so a slow old response is not shown.
    let ignore = false;

    async function load() {
      try {
        const page = await getTitles({ type, limit: perPage, offset });
        if (!ignore) setResult({ request, page });
      } catch (err) {
        if (ignore) return;
        setResult({
          request,
          error:
            err instanceof Error
              ? err.message
              : "Something went wrong loading titles.",
        });
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [request, type, perPage, offset]);

  return (
    <>
      <h1>{heading}</h1>

      {loading && <p role="status">Loading…</p>}
      {current !== null && "error" in current && (
        <>
          <p role="alert">{current.error}</p>
          <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </>
      )}
      {current !== null &&
        "page" in current &&
        (current.page.items.length === 0 ? (
          // Only from a url past the last page, e.g. a typed ?page=99999.
          <p>No titles on this page.</p>
        ) : (
          <div className="card-grid">
            {current.page.items.map((title) => (
              <TitleCard key={title.url} title={title} />
            ))}
          </div>
        ))}

      <Pagination
        currentPage={currentPage}
        perPage={perPage}
        hasNext={
          current !== null && "page" in current && current.page.next !== null
        }
        onPageChange={setPage}
        onPerPageChange={setPerPage}
      />
    </>
  );
}
