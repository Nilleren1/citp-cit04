import type { Page } from '../../../../sp2-backend/src/dto/shared.ts';
import type { SearchEntry } from '../../../../sp2-backend/src/data/search_history.ts';
import { apiDelete, apiGet } from './api.ts';

export const getSearchHistory = (userId: number, url?: string) =>
  apiGet<Page<SearchEntry>>(url ?? `/users/${userId}/search-history`);

export const deleteHistoryEntry = (userId: number, historyId: number) =>
  apiDelete(`/users/${userId}/search-history/${historyId}`);

export const clearSearchHistory = (userId: number) =>
  apiDelete(`/users/${userId}/search-history`);