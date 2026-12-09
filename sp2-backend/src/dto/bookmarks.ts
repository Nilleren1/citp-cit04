// The functions that build the bookmark and search history JSON shapes from the database rows.

import type { TitleBookmark, PersonBookmark } from '../data/bookmarks.js';
import type { SearchEntry } from '../data/search_history.js';
import type { TitleBookmarkDto, PersonBookmarkDto, SearchEntryDto } from './types.js';
import { titleUrl, personUrl, userUrl } from './shared.js';

export function toTitleBookmarkDto(b: TitleBookmark, base: string): TitleBookmarkDto {
  return {
    url: `${userUrl(base, b.userId)}/title-bookmarks/${b.tconst}`,
    title: { url: titleUrl(base, b.tconst), title: b.title },
    list: b.list,
    createdAt: b.createdAt.toISOString(),
  };
}

export function toPersonBookmarkDto(b: PersonBookmark, base: string): PersonBookmarkDto {
  return {
    url: `${userUrl(base, b.userId)}/person-bookmarks/${b.nconst}`,
    person: { url: personUrl(base, b.nconst), name: b.name },
    createdAt: b.createdAt.toISOString(),
  };
}

export function toSearchEntryDto(e: SearchEntry, base: string): SearchEntryDto {
  return {
    url: `${userUrl(base, e.userId)}/search-history/${e.historyId}`,
    query: e.query,
    createdAt: e.createdAt.toISOString(),
  };
}