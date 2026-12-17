import { useEffect, useState } from "react";
import PersonCard from "../components/PersonCard.tsx";
import { Pagination } from "../components/Pagination/Pagination.tsx";
import { usePaging } from "../hooks/usePaging.ts";
import { getPersons } from "../services/persons.ts";
import type {
  PersonSummaryDto,
  Page,
} from "../../../../sp2-backend/src/dto/types.ts";

/** What a request gave, a page of persons or an error message, and which request it was. */
type Result =
  | { request: string; page: Page<PersonSummaryDto> }
  | { request: string; error: string };

/** The list of persons, one page at a time. The page and page size are in the url. */
export default function PersonPage() {
  const { currentPage, perPage, offset, setPage, setPerPage } = usePaging();
  // Counts "Try again" clicks. The page stays the same then, so it would not run the effect again.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  // The request this page needs now. It is loading until the result is for this request,
  // which also covers the browser's back and forward buttons: they change the url, not a state here.
  const request = `${perPage}/${offset}/${attempt}`;
  const loading = result?.request !== request;
  const current = loading ? null : result;

  useEffect(() => {
    // Set by the cleanup when a newer request starts, so a slow old response is not shown.
    let ignore = false;

    async function load() {
      try {
        const page = await getPersons({ limit: perPage, offset });
        if (!ignore) setResult({ request, page });
      } catch (err) {
        if (ignore) return;
        setResult({
          request,
          error:
            err instanceof Error
              ? err.message
              : "Something went wrong loading persons.",
        });
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [request, perPage, offset]);

  return (
    <div className="container-lg px-4 py-4">
      <p className="eyebrow mb-1">Browse</p>
      <h1 className="h2 mb-4">People</h1>

      {loading && (
        <div className="spinner-border spinner-border-sm" role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      )}

      {current !== null && "error" in current && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
          <span>{current.error}</span>
          <button className="btn btn-sm btn-outline-danger" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      )}

      {current !== null && "page" in current && (
        current.page.items.length === 0 ? (
          // Only from a url past the last page, e.g. a typed ?page=99999.
          <p className="text-secondary">No persons on this page.</p>
        ) : (
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-4">
            {current.page.items.map((person) => (
              <div className="col" key={person.url}>
                <PersonCard person={person} />
              </div>
            ))}
          </div>
        )
      )}

      <div className="mt-4">
        <Pagination
          currentPage={currentPage}
          perPage={perPage}
          hasNext={current !== null && "page" in current && current.page.next !== null}
          onPageChange={setPage}
          onPerPageChange={setPerPage}
        />
      </div>
    </div>
  );
}
