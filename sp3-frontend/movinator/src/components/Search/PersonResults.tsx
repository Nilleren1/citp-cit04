import "./SearchResults.css";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Alert, Button, ListGroup, Spinner } from "react-bootstrap";
import ImageFor from "../ImageFor.tsx";
import { Pagination } from "../Pagination/Pagination.tsx";
import { usePaging } from "../../hooks/usePaging.ts";
import { idFromUrl } from "../../helpers/ids.ts";
import type { PersonSearch } from "../../helpers/search-url.ts";
import { getPersons } from "../../services/persons.ts";
import type {
  Page,
  PersonSummaryDto,
} from "../../../../../sp2-backend/src/dto/types.ts";

/** What a request gave, a page of persons or an error message, and which request it was. */
type Result =
  | { request: string; page: Page<PersonSummaryDto> }
  | { request: string; error: string };

/** The people that match a search, one page at a time. The page and page size are in the url. */
export default function PersonResults({ search }: { search: PersonSearch }) {
  const { currentPage, perPage, offset, setPage, setPerPage } = usePaging();
  // Counts "Try again" clicks. Nothing else changes then, so it would not run the effect again.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  // The request this list needs now: the search and the page. Loading until the result is for it.
  const request = JSON.stringify([search, perPage, offset, attempt]);
  const loading = result?.request !== request;
  const current = loading ? null : result;

  useEffect(() => {
    // Set by the cleanup when a newer request starts, so a slow old response is not shown.
    let ignore = false;

    async function load() {
      try {
        const page = await getPersons({ ...search, limit: perPage, offset });
        if (!ignore) setResult({ request, page });
      } catch (err) {
        if (ignore) return;
        setResult({
          request,
          error:
            err instanceof Error
              ? err.message
              : "Something went wrong searching people.",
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
              ? `No people match ${searched}. Try the Titles tab or a different spelling.`
              : "No more results. Go back a page."}
          </p>
        ) : (
          <ListGroup>
            {current.page.items.map((person) => {
              // The url ends with the nconst: http://localhost:3000/persons/nm0000138
              const nconst = idFromUrl(person.url);
              return (
                <ListGroup.Item
                  key={person.url}
                  className="d-flex align-items-center gap-3"
                >
                  <div className="result-thumb">
                    <ImageFor nconst={nconst} name={person.name} />
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{person.name}</div>
                    <div className="small text-secondary">
                      {person.professions.join(", ")}
                    </div>
                  </div>
                  <Link to={`/persons/${nconst}`} className="text-nowrap">
                    View person
                    <span className="visually-hidden">
                      : {person.name}
                    </span>{" "}
                    <span aria-hidden="true">→</span>
                  </Link>
                </ListGroup.Item>
              );
            })}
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
