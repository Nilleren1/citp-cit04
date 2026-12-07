// Requests to /persons.

import type { Page, PersonPhotoDto, PersonSummaryDto } from "../types.ts";
import { apiGet } from "./api.ts";

/** A page of persons: limit persons, after skipping the first offset. */
export function getPersons(
  limit: number,
  offset: number,
): Promise<Page<PersonSummaryDto>> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  return apiGet<Page<PersonSummaryDto>>(`/persons?${params}`);
}

/** A person's photo, which the API looks up at TMDB. image is null if TMDB has none. */
export function getPersonPhoto(nconst: string): Promise<PersonPhotoDto> {
  return apiGet<PersonPhotoDto>(`/persons/${nconst}/photo`);
}
