// Requests to /titles.
import type { Page } from '../../../../sp2-backend/src/dto/shared.ts';
import type {TitleDto, CastMemberDto, TitleSummaryDto } from '../../../../sp2-backend/src/dto/titles.ts';
import { apiGet } from './api.ts';

export function getTitles(url = '/titles?limit=10'): Promise<Page<TitleSummaryDto>> {
  return apiGet<Page<TitleSummaryDto>>(url);
}

export function getTitle(tconst: string): Promise<TitleDto> {
  return apiGet(`/titles/${tconst}`);
}

export function getCast(tconst: string, url = `/titles/${tconst}/cast`): Promise<Page<CastMemberDto>> {
  return apiGet(url);
}

export function getSimilarTitles(tconst: string): Promise<Page<TitleSummaryDto>> {
  return apiGet(`/titles/${tconst}/similar-titles`);
}