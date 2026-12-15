import type {
  Page, UserDto, TitleSummaryDto, NewUserDto, UpdateUserDto, ChangePasswordDto,
} from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, withQuery } from './api.ts';

export const signup = (data: NewUserDto) => apiPost<UserDto>('/users', data);

export const getUser = (userId: string | number) => apiGet<UserDto>(`/users/${userId}`);

export const updateUser = (userId: string | number, data: UpdateUserDto) =>
  apiPatch<UserDto>(`/users/${userId}`, data);

export const changePassword = (userId: string | number, data: ChangePasswordDto) =>
  apiPut<void>(`/users/${userId}/password`, data);

export const deleteUser = (userId: string | number) => apiDelete(`/users/${userId}`);

export function getRecommendations(
  userId: string | number,
  basis: 'bookmarks' | 'ratings',
  limit: number,
  url?: string,
): Promise<Page<TitleSummaryDto>> {
  return apiGet(url ?? withQuery(`/users/${userId}/recommendations`, { basis, limit }));
}