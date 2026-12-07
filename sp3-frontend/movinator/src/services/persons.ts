// Requests to /persons.

import type { Page, PersonSummaryDto } from "../types.ts";
import { apiGet } from "./api.ts";

/** A page of persons: the first one, or the one at url (a page's next or prev link). */
export function getPersons(
  url = "/persons?limit=10",
): Promise<Page<PersonSummaryDto>> {
  return apiGet<Page<PersonSummaryDto>>(url);
}
