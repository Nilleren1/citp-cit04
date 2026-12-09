import type { Page, KeywordDto, TrendingSearchDto } from '../../../../sp2-backend/src/dto/types.ts';
import { apiGet, withQuery } from './api.ts';

export const getTrendingSearches = (limit = 10, offset = 0) =>
  apiGet<Page<TrendingSearchDto>>(withQuery('/trending-searches', { limit, offset }));

export const searchKeywords = (q: string, limit = 20, offset = 0) =>
  apiGet<Page<KeywordDto>>(withQuery('/keywords', { q, limit, offset }));