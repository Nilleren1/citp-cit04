import type { Page, RatingDto, NewRatingDto, UpdateRatingDto } from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, apiPost, apiPut } from './api.ts';

export const getUserRatings = (userId: number, url?: string) =>
  apiGet<Page<RatingDto>>(url ?? `/users/${userId}/ratings`);

export const getUserRating = (userId: number, tconst: string) =>
  apiGet<RatingDto>(`/users/${userId}/ratings/${tconst}`);

export const getTitleRatings = (tconst: string, url?: string) =>
  apiGet<Page<RatingDto>>(url ?? `/titles/${tconst}/ratings`);

export const createRating = (userId: number, data: NewRatingDto) =>
  apiPost<RatingDto>(`/users/${userId}/ratings`, data);

export const updateRating = (userId: number, tconst: string, data: UpdateRatingDto) =>
  apiPut<RatingDto>(`/users/${userId}/ratings/${tconst}`, data);

export const deleteRating = (userId: number, tconst: string) =>
  apiDelete(`/users/${userId}/ratings/${tconst}`);