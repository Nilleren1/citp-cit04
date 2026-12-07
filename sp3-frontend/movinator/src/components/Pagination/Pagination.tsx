import "./Pagination.css";
import { PER_PAGE_OPTIONS } from "../../hooks/usePaging.ts";

// A page button is either a page number, or an ellipsis ("…") gap marker.
type PageItem = number | "ellipsis";

type PaginationProps = {
  currentPage: number; // 1-based (first page is 1, not 0)
  perPage: number; // how many items are shown per page
  hasNext: boolean; // false on the last page, where the API's next link is null
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
};

// getPageNumbers returns the page buttons to display, with an ellipsis for a gap.
// The API does not say how many pages there are, so only pages known to exist are shown:
// the first page, the two pages before the current one, the current page, and the next
// page when there is one. There is no last page button.
function getPageNumbers(currentPage: number, hasNext: boolean): PageItem[] {
  const result: PageItem[] = [1];
  const from = Math.max(2, currentPage - 2);
  const to = hasNext ? currentPage + 1 : currentPage;

  if (from > 2) result.push("ellipsis");
  for (let p = from; p <= to; p++) result.push(p);

  return result;
}

/** Back and Next buttons, the page numbers around the current page and a page size menu. */
export function Pagination({
  currentPage,
  perPage,
  hasNext,
  onPageChange,
  onPerPageChange,
}: PaginationProps) {
  const pages = getPageNumbers(currentPage, hasNext);

  return (
    <nav className="pagination" aria-label="Pagination">
      <div className="pagination-row">
        <div className="pagination-pages">
          <button
            className="page-btn page-nav"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            ‹ Back
          </button>

          {pages.map((page) =>
            page === "ellipsis" ? (
              // There is at most one ellipsis, so the key can be fixed.
              <span key="ellipsis" className="page-btn page-ellipsis">
                …
              </span>
            ) : page === currentPage ? (
              // The current page is not a button: it is already shown.
              <span key={page} className="page-btn active" aria-current="page">
                {page}
              </span>
            ) : (
              <button
                key={page}
                className="page-btn"
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            ),
          )}

          <button
            className="page-btn page-nav"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!hasNext}
          >
            Next ›
          </button>
        </div>

        <label className="pagination-per-page">
          Results per page
          <select
            value={perPage}
            onChange={(e) => onPerPageChange(Number(e.target.value))}
          >
            {PER_PAGE_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
    </nav>
  );
}
