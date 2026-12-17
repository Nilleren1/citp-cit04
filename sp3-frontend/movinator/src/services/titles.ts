import type {
  Page,
  TitleDto,
  CastMemberDto,
  TitleSummaryDto,
} from "../../../../sp2-backend/src/dto/types.ts";
import { apiGet, withQuery } from "./api.ts";

export interface TitleParams {
  q?: string;
  match?: "exact" | "best" | "weighted";
  title?: string;
  plot?: string;
  character?: string;
  person?: string;
  type?: string;
  genre?: string;
  year?: number;
  minRating?: number;
  cast?: string;
  sort?: "rating";
  limit?: number;
  offset?: number;
}

/** A page of titles: built from params, or the url of a next/prev link. */
export function getTitles(
  params: TitleParams = { limit: 10 },
  url?: string,
): Promise<Page<TitleSummaryDto>> {
  return apiGet(url ?? withQuery("/titles", { ...params }));
}

export function getTitle(tconst: string): Promise<TitleDto> {
  return apiGet(`/titles/${tconst}`);
}

export function getCast(
  tconst: string,
  url?: string,
): Promise<Page<CastMemberDto>> {
  return apiGet(url ?? `/titles/${tconst}/cast`);
}

export function getSimilarTitles(
  tconst: string,
  url?: string,
): Promise<Page<TitleSummaryDto>> {
  return apiGet(url ?? `/titles/${tconst}/similar-titles`);
}

export function getGenres(): Promise<string[]> {
  return apiGet("/titles/genres");
}