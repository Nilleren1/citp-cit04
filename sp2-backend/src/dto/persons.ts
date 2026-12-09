// The functions that build the JSON shapes of persons from the database rows.

import type { PersonSummary, Person, CoPlayer, PersonWord } from '../data/persons.js';
import type { PersonSummaryDto, PersonDto, PersonPhotoDto, CoPlayerDto, PersonWordDto } from './types.js';
import { personUrl } from './shared.js';

export function toPersonSummaryDto(p: PersonSummary, base: string): PersonSummaryDto {
  return {
    url: personUrl(base, p.nconst),
    name: p.name,
    professions: p.professions,
  };
}

export function toPersonDto(p: Person, base: string): PersonDto {
  return {
    url: personUrl(base, p.nconst),
    name: p.name,
    birthYear: p.birthYear,
    deathYear: p.deathYear,
    professions: p.professions,
    // A person has no rating when none of their titles has votes.
    rating: p.rating === null
      ? null
      : {
          rating: p.rating,
          // When rating is set, name_rating has a row, so these are set too.
          numVotes: p.numVotes!,
          numTitles: p.numTitles!,
          updatedAt: p.ratingUpdatedAt!.toISOString(),
        },
  };
}

export function toPersonPhotoDto(nconst: string, image: string | null, base: string): PersonPhotoDto {
  return {
    url: `${personUrl(base, nconst)}/photo`,
    image,
  };
}

export function toCoPlayerDto(c: CoPlayer, base: string): CoPlayerDto {
  return {
    url: personUrl(base, c.nconst),
    name: c.name,
    titleCount: c.titleCount,
  };
}

export function toPersonWordDto(w: PersonWord): PersonWordDto {
  return {
    word: w.word,
    frequency: w.frequency,
  };
}
