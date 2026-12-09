import type { Page, UserDto, LoginDto, TitleSummaryDto } from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, withQuery } from './api.ts';

export const signup = (data: UserDto) => apiPost<UserDto>('/users', data);

export const getUser = (userId: number) => apiGet<UserDto>(`/users/${userId}`);

export const updateUser = (userId: number, data: UserDto) =>
  apiPatch<UserDto>(`/users/${userId}`, data);

export const changePassword = (userId: number, data: LoginDto) =>
  apiPut<void>(`/users/${userId}/password`, data);

export const deleteUser = (userId: number) => apiDelete(`/users/${userId}`);

export function getRecommendations(
  userId: number,
  basis: 'bookmarks' | 'ratings',
  url?: string,
): Promise<Page<TitleSummaryDto>> {
  return apiGet(url ?? withQuery(`/users/${userId}/recommendations`, { basis }));
}