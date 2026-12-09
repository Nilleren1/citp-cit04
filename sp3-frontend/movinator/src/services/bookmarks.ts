import type {
  Page, TitleBookmarkDto, PersonBookmarkDto, BookmarkList,
  NewTitleBookmarkDto, UpdateTitleBookmarkDto, NewPersonBookmarkDto,
} from '../../../../sp2-backend/src/dto/types.ts';
import { apiDelete, apiGet, apiPost, apiPut, withQuery } from './api';

// Titles
export const getTitleBookmarks = (userId: number, list: BookmarkList, url?: string) =>
  apiGet<Page<TitleBookmarkDto>>(url ?? withQuery(`/users/${userId}/title-bookmarks`, { list }));

export const getTitleBookmark = (userId: number, tconst: string) =>
  apiGet<TitleBookmarkDto>(`/users/${userId}/title-bookmarks/${tconst}`);

export const addTitleBookmark = (userId: number, data: NewTitleBookmarkDto) =>
  apiPost<TitleBookmarkDto>(`/users/${userId}/title-bookmarks`, data);

export const updateTitleBookmark = (userId: number, tconst: string, data: UpdateTitleBookmarkDto) =>
  apiPut<TitleBookmarkDto>(`/users/${userId}/title-bookmarks/${tconst}`, data);

export const removeTitleBookmark = (userId: number, tconst: string) =>
  apiDelete(`/users/${userId}/title-bookmarks/${tconst}`);

// Persons
export const getPersonBookmarks = (userId: number, url?: string) =>
  apiGet<Page<PersonBookmarkDto>>(url ?? `/users/${userId}/person-bookmarks`);

export const getPersonBookmark = (userId: number, nconst: string) =>
  apiGet<PersonBookmarkDto>(`/users/${userId}/person-bookmarks/${nconst}`);

export const addPersonBookmark = (userId: number, data: NewPersonBookmarkDto) =>
  apiPost<PersonBookmarkDto>(`/users/${userId}/person-bookmarks`, data);

export const removePersonBookmark = (userId: number, nconst: string) =>
  apiDelete(`/users/${userId}/person-bookmarks/${nconst}`);