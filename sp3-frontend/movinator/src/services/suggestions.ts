import type {
  Page,
  PersonSummaryDto,
  TitleSummaryDto,
} from "../../../../sp2-backend/src/dto/types.ts";
import { apiGet, withQuery } from "./api.ts";

// Suggestions for the search field while the user types. Each returns a short plain list.

/** Up to 5 titles where a word starts with the text, most voted first. The API never logs these. */
export function getTitleSuggestions(text: string): Promise<TitleSummaryDto[]> {
  return apiGet(withQuery("/titles/suggestions", { q: text }));
}

/**
 * The first 5 people of the normal person search. Sent without the token: with it, the API
 * would save every half-typed text in the user's search history (and in trending searches).
 */
export async function getPersonSuggestions(
  text: string,
): Promise<PersonSummaryDto[]> {
  const page = await apiGet<Page<PersonSummaryDto>>(
    withQuery("/persons", { q: text, limit: 5 }),
    { anonymous: true },
  );
  return page.items;
}
