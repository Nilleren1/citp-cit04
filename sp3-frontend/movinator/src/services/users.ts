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

// Recommendations already fetched, by user, basis and limit, so going back to a page
// does not ask the API again. Emptied when a bookmark or rating changes (see
// bookmarks.ts and ratings.ts), so the list stays current.
const recommendationCache = new Map<string, Promise<Page<TitleSummaryDto>>>();

export function clearRecommendations() {
  recommendationCache.clear();
}

export function getRecommendations(
  userId: string | number,
  basis: 'bookmarks' | 'ratings',
  limit: number,
  url?: string,
): Promise<Page<TitleSummaryDto>> {
  const key = url ?? `${userId}:${basis}:${limit}`;
  let page = recommendationCache.get(key);
  if (!page) {
    const request = apiGet<Page<TitleSummaryDto>>(url ?? withQuery(`/users/${userId}/recommendations`, { basis, limit }));
    // A failed request is not kept, so the next visit tries again.
    request.catch(() => {
      if (recommendationCache.get(key) === request) recommendationCache.delete(key);
    });
    recommendationCache.set(key, request);
    page = request;
  }
  return page;
}