import type { Page } from '../../../../sp2-backend/src/dto/shared.ts';
import type { PersonDto, PersonSummaryDto, CoPlayerDto, PersonWordDto, PersonPhotoDto } from '../../../../sp2-backend/src/dto/persons.ts';
import { apiGet, withQuery } from './api.ts';

export interface PersonParams {
  q?: string;
  name?: string; profession?: string; title?: string; character?: string;
  limit?: number; offset?: number;
}

export function getPersons(params: PersonParams = { limit: 10 }, url?: string): Promise<Page<PersonSummaryDto>> {
  return apiGet(url ?? withQuery('/persons', { ...params }));
}

export function getPerson(nconst: string): Promise<PersonDto> {
  return apiGet(`/persons/${nconst}`);
}

export function getCoPlayers(
  nconst: string,
  sort: 'frequency' | 'popularity' = 'frequency',
  url?: string,
): Promise<Page<CoPlayerDto>> {
  return apiGet(url ?? withQuery(`/persons/${nconst}/co-players`, { sort }));
}

export function getPersonWords(nconst: string): Promise<Page<PersonWordDto>> {
  return apiGet(`/persons/${nconst}/words`);
}

export function getPersonPhoto(nconst: string): Promise<PersonPhotoDto> {
  return apiGet<PersonPhotoDto>(`/persons/${nconst}/photo`);
}