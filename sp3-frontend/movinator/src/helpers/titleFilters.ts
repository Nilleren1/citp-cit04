export const FILTER_PARAMS = ["genre", "year", "minRating", "sort"] as const;

export interface TitleFilterValues {
  genre?: string;
  year?: number;
  minRating?: number;
  sort?: "rating";
}

/** The filters in the url, checked with the same rules as the backend. */
export function readFilters(p: URLSearchParams): TitleFilterValues {
  const filters: TitleFilterValues = {};

  const genre = p.get("genre")?.trim();
  if (genre) filters.genre = genre;

  const year = p.get("year")?.trim();
  if (year && /^\d{4}$/.test(year)) filters.year = Number(year);

  const minRating = p.get("minRating")?.trim();
  if (minRating && /^\d+(\.\d+)?$/.test(minRating)) {
    const n = Number(minRating);
    if (n >= 1 && n <= 10) filters.minRating = n;
  }

  if (p.get("sort") === "rating") filters.sort = "rating";
  return filters;
}