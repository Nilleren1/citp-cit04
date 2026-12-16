import "./SearchResults.css";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Alert, Button, ListGroup, Spinner } from "react-bootstrap";
import { Pagination } from "../Pagination/Pagination.tsx";
import { usePaging } from "../../hooks/usePaging.ts";
import { idFromUrl } from "../../helpers/ids.ts";
import type { TitleSearch } from "../../helpers/search-url.ts";
import { getTitles } from "../../services/titles.ts";
import type {
  Page,
  TitleSummaryDto,
} from "../../../../../sp2-backend/src/dto/types.ts";

/** What a request gave, a page of titles or an error message, and which request it was. */
type Result =
  | { request: string; page: Page<TitleSummaryDto> }
  | { request: string; error: string };

/** The titles that match a search, one page at a time. The page and page size are in the url. */
export default function TitleResults({ search }: { search: TitleSearch }) {
  const { currentPage, perPage, offset, setPage, setPerPage } = usePaging();
  // Counts "Try again" clicks. Nothing else changes then, so it would not run the effect again.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  // The request this list needs now. The search is part of it, so a new search loads too,
  // not only a new page. It is loading until the result is for this request.
  const request = JSON.stringify([search, perPage, offset, attempt]);
  const loading = result?.request !== request;
  const current = loading ? null : result;

  useEffect(() => {
    // Set by the cleanup when a newer request starts, so a slow old response is not shown.
    let ignore = false;

    async function load() {
      try {
        const page = await getTitles({ ...search, limit: perPage, offset });
        if (!ignore) setResult({ request, page });
      } catch (err) {
        if (ignore) return;
        setResult({
          request,
          error:
            err instanceof Error
              ? err.message
              : "Something went wrong searching titles.",
        });
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [request, search, perPage, offset]);

  // An advanced search has no q, so there is no single text to quote.
  const searched = search.q ? `“${search.q}”` : "your search";

  return (
    <>
      {loading && (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading…</span>
          </Spinner>
        </div>
      )}

      {current !== null && "error" in current && (
        <Alert
          variant="danger"
          className="d-flex align-items-center justify-content-between gap-3"
        >
          <span>{current.error}</span>
          <Button
            variant="outline-light"
            size="sm"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Try again
          </Button>
        </Alert>
      )}

      {current !== null &&
        "page" in current &&
        (current.page.items.length === 0 ? (
          <p className="text-secondary py-3">
            {currentPage === 1
              ? `No titles match ${searched}. Try the People tab or a different spelling.`
              : "No more results. Go back a page."}
          </p>
        ) : (
          <ListGroup>
            {current.page.items.map((title) => (
              <ListGroup.Item
                key={title.url}
                className="d-flex align-items-center gap-3"
              >
                <div className="result-thumb">
                  {/* Empty alt: the title is written right next to it. */}
                  {title.poster !== null && (
                    <img
                      src={title.poster}
                      alt=""
                      loading="lazy"
                      // A dead poster link would show the browser's broken-image icon: hide it.
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                      }}
                    />
                  )}
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold">{title.title}</div>
                  <div className="small text-secondary">
                    {title.startYear ?? "Unknown year"} · {title.type}
                  </div>
                </div>
                <Link
                  to={`/titles/${idFromUrl(title.url)}`}
                  className="text-nowrap"
                >
                  View title
                  <span className="visually-hidden">: {title.title}</span>{" "}
                  <span aria-hidden="true">→</span>
                </Link>
              </ListGroup.Item>
            ))}
          </ListGroup>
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
