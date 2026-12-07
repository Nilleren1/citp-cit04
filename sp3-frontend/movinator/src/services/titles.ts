// Requests to /titles.

import type { Page, TitleSummaryDto } from '../types.ts';
import { apiGet } from './api.ts';

/** A page of titles: limit titles, after skipping the first offset. */
export function getTitles(limit: number, offset: number): Promise<Page<TitleSummaryDto>> {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  return apiGet<Page<TitleSummaryDto>>(`/titles?${params}`);
}
