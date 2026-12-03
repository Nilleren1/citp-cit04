// The JSON shapes the API returns, copied from sp2-backend (dto/shared.ts, dto/titles.ts and
// middleware/errors.ts). They will be replaced by types imported from the backend later:
// the DTO files also import database code, which does not compile in the browser.

/** A page of a list. next and prev are the urls of the neighbouring pages, or null at either end. */
export interface Page<T> {
  url: string;
  items: T[];
  limit: number;
  offset: number;
  next: string | null;
  prev: string | null;
}

/** A title in a list (an item in GET /titles and GET /titles/:tconst/similar-titles). */
export interface TitleSummaryDto {
  url: string;
  title: string;
  type: string;
  startYear: number | null;
  poster: string | null;
  averageRating: number | null;
}

/** The body of every error response. */
export interface ApiErrorBody {
  status: number;
  error: string;
  message: string;
  details: { field: string; message: string }[];
}
