import type { Page } from '../../../../sp2-backend/src/dto/shared.ts';
import type { Keyword } from '../../../../sp2-backend/src/data/keywords.ts';
import type { TrendingSearch } from '../../../../sp2-backend/src/data/search_history.ts';
import { apiGet, withQuery } from './api.ts';

export const getTrendingSearches = (limit = 10, offset = 0) =>
  apiGet<Page<TrendingSearch>>(withQuery('/trending-searches', { limit, offset }));

export const searchKeywords = (q: string, limit = 20, offset = 0) =>
  apiGet<Page<Keyword>>(withQuery('/keywords', { q, limit, offset }));