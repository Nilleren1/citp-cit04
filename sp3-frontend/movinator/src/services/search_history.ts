import type { Page, SearchEntryDto } from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, withQuery } from './api.ts';

export const getSearchHistory = (userId: string | number, limit: number, offset: number) =>
  apiGet<Page<SearchEntryDto>>(withQuery(`/users/${userId}/search-history`, { limit, offset }));

export const deleteHistoryEntry = (userId: string | number, historyId: string) =>
  apiDelete(`/users/${userId}/search-history/${historyId}`);

export const clearSearchHistory = (userId: string | number) =>
  apiDelete(`/users/${userId}/search-history`);