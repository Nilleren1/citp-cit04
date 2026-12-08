import type { Page } from '../../../../sp2-backend/src/dto/shared.ts';
import type { RatingDto } from '../../../../sp2-backend/src/dto/ratings.ts';
import { apiDelete, apiGet, apiPost, apiPut } from './api.ts';

export const getUserRatings = (userId: number, url?: string) =>
  apiGet<Page<RatingDto>>(url ?? `/users/${userId}/ratings`);

export const getUserRating = (userId: number, tconst: string) =>
  apiGet<RatingDto>(`/users/${userId}/ratings/${tconst}`);

export const getTitleRatings = (tconst: string, url?: string) =>
  apiGet<Page<RatingDto>>(url ?? `/titles/${tconst}/ratings`);

export const createRating = (userId: number, data: RatingDto) =>
  apiPost<RatingDto>(`/users/${userId}/ratings`, data);

export const updateRating = (userId: number, tconst: string, data: RatingDto) =>
  apiPut<RatingDto>(`/users/${userId}/ratings/${tconst}`, data);

export const deleteRating = (userId: number, tconst: string) =>
  apiDelete(`/users/${userId}/ratings/${tconst}`);