// Requests to /titles.

import type { Page, TitleSummaryDto } from '../types.ts';
import { apiGet } from './api.ts';

/** A page of titles: the first one, or the one at url (a page's next or prev link). */
export function getTitles(url = '/titles?limit=10'): Promise<Page<TitleSummaryDto>> {
  return apiGet<Page<TitleSummaryDto>>(url);
}
