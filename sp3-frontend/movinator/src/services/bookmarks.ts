import type {
  Page, TitleBookmarkDto, PersonBookmarkDto, BookmarkList,
  NewTitleBookmarkDto, UpdateTitleBookmarkDto, NewPersonBookmarkDto,
} from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, apiPost, apiPut, withQuery } from './api';

// Titles
export const getTitleBookmarks = (userId: string | number, list: BookmarkList, limit = 5, url?: string) =>
  apiGet<Page<TitleBookmarkDto>>(url ?? withQuery(`/users/${userId}/title-bookmarks`, { list, limit }));

export const getTitleBookmark = (userId: string | number, tconst: string) =>
  apiGet<TitleBookmarkDto>(`/users/${userId}/title-bookmarks/${tconst}`);

export const addTitleBookmark = (userId: string | number, data: NewTitleBookmarkDto) =>
  apiPost<TitleBookmarkDto>(`/users/${userId}/title-bookmarks`, data);

export const updateTitleBookmark = (userId: string | number, tconst: string, data: UpdateTitleBookmarkDto) =>
  apiPut<TitleBookmarkDto>(`/users/${userId}/title-bookmarks/${tconst}`, data);

export const removeTitleBookmark = (userId: string | number, tconst: string) =>
  apiDelete(`/users/${userId}/title-bookmarks/${tconst}`);

// Persons
export const getPersonBookmarks = (userId: string | number, limit = 5, url?: string) =>
  apiGet<Page<PersonBookmarkDto>>(url ?? withQuery(`/users/${userId}/person-bookmarks`, { limit }));

export const getPersonBookmark = (userId: string | number, nconst: string) =>
  apiGet<PersonBookmarkDto>(`/users/${userId}/person-bookmarks/${nconst}`);

export const addPersonBookmark = (userId: string | number, data: NewPersonBookmarkDto) =>
  apiPost<PersonBookmarkDto>(`/users/${userId}/person-bookmarks`, data);

export const removePersonBookmark = (userId: string | number, nconst: string) =>
  apiDelete(`/users/${userId}/person-bookmarks/${nconst}`);