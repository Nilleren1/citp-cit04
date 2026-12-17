import type { Page, RatingDto, NewRatingDto, UpdateRatingDto } from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, apiPost, apiPut, withQuery } from './api.ts';
import { clearRecommendations } from './users.ts';

export const getUserRatings = (userId: string | number, limit: number, offset: number) =>
  apiGet<Page<RatingDto>>(withQuery(`/users/${userId}/ratings`, { limit, offset }));

export const getUserRating = (userId: string | number, tconst: string) =>
  apiGet<RatingDto>(`/users/${userId}/ratings/${tconst}`);

export const getTitleRatings = (tconst: string, url?: string) =>
  apiGet<Page<RatingDto>>(url ?? `/titles/${tconst}/ratings`);

// A change to a rating changes the recommendations, so it empties their cache.
export const createRating = (userId: string | number, data: NewRatingDto) =>
  apiPost<RatingDto>(`/users/${userId}/ratings`, data).finally(clearRecommendations);

export const updateRating = (userId: string | number, tconst: string, data: UpdateRatingDto) =>
  apiPut<RatingDto>(`/users/${userId}/ratings/${tconst}`, data).finally(clearRecommendations);

export const deleteRating = (userId: string | number, tconst: string) =>
  apiDelete(`/users/${userId}/ratings/${tconst}`).finally(clearRecommendations);