import type { Page, SearchEntryDto } from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet } from './api.ts';

export const getSearchHistory = (userId: number, url?: string) =>
  apiGet<Page<SearchEntryDto>>(url ?? `/users/${userId}/search-history`);

export const deleteHistoryEntry = (userId: number, historyId: number) =>
  apiDelete(`/users/${userId}/search-history/${historyId}`);

export const clearSearchHistory = (userId: number) =>
  apiDelete(`/users/${userId}/search-history`);