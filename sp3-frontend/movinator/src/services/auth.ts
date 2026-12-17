import type { TokenDto, LoginDto, NewUserDto, UserDto } from '../../../../sp2-backend/src/dto/types.ts';
import type { Session } from '../models.ts';
import { toSession, isExpired } from '../helpers/mappers.ts';
import { apiDelete, apiPost, tokenStore } from './api.ts';

const SESSION_KEY = 'session';

/** The saved session, or null if there is none or it has expired. */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    const session: Session = { ...s, expiresAt: new Date(s.expiresAt) };
    if (isExpired(session)) { clearSession(); return null; }
    return session;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  tokenStore.clear();
}

export async function login(credentials: LoginDto): Promise<Session> {
  const token = await apiPost<TokenDto>('/tokens', credentials);
  const session = toSession(token);
  tokenStore.set(token.token);
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

/** Creates the account, then logs in with the same credentials. */
export async function signup(data: NewUserDto): Promise<Session> {
  await apiPost<UserDto>('/users', data);
  try {
    return await login({ username: data.username, password: data.password });
  } catch (err) {
    // Signing up again would now say the username is taken, so say what really happened.
    throw new Error('Your account was created, but logging in failed. Try logging in.', { cause: err });
  }
}

export async function logout(): Promise<void> {
  try { await apiDelete('/tokens/current'); } finally { clearSession(); }
}

export function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}