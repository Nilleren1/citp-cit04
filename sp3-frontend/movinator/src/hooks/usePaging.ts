import { useSearchParams } from "react-router";

export const PER_PAGE_OPTIONS = [1, 5, 10, 20];
const DEFAULT_PER_PAGE = 10;

/** A whole number of at least 1 from a query parameter, or null if the value is anything else. */
function positiveInt(value: string | null): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : null;
}

/**
 * The page of a list and its page size, kept in the url (?page=3&limit=10) so that reload,
 * the back button and bookmarks keep them. Missing or invalid values mean page 1, 10 per page.
 */
export function usePaging() {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = positiveInt(searchParams.get("page")) ?? 1;
  const limit = positiveInt(searchParams.get("limit"));
  // Only the sizes in the menu: any other value would not match an option in the select.
  const perPage =
    limit !== null && PER_PAGE_OPTIONS.includes(limit)
      ? limit
      : DEFAULT_PER_PAGE;

  function update(page: number, size: number) {
    setSearchParams((prev) => {
      // Copied, so other query parameters (a search later on) stay as they are.
      const next = new URLSearchParams(prev);
      // Default values are left out, so the first page is just the list's own url.
      if (page === 1) next.delete("page");
      else next.set("page", String(page));
      if (size === DEFAULT_PER_PAGE) next.delete("limit");
      else next.set("limit", String(size));
      return next;
    });
  }

  return {
    currentPage,
    perPage,
    /** How many items come before this page: the API's offset. */
    offset: (currentPage - 1) * perPage,
    setPage: (page: number) => update(page, perPage),
    // A new page size starts again at page 1: the old page number would point somewhere else.
    setPerPage: (size: number) => update(1, size),
  };
}
