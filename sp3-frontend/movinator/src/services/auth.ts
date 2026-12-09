import type { TokenDto, LoginDto } from '../../../../sp2-backend/src/dto/users.ts';
import { apiPost, apiDelete } from './api.ts';
import { tokenStore } from './api.ts';

export async function login(credentials: LoginDto): Promise<TokenDto> {
  const token = await apiPost<TokenDto>('/tokens', credentials);
  tokenStore.set(token.token);
  return token;
}

export async function logout(): Promise<void> {
  try { await apiDelete('/tokens/current'); } finally { tokenStore.clear(); }
}
