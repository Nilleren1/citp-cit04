import type { TokenDto } from '../../../../sp2-backend/src/dto/types.ts';
import type { Session } from '../models.ts';
import { idFromUrl } from '../helpers/ids.ts';

export function toSession(token: TokenDto): Session {
  return {
    token: token.token,
    userId: idFromUrl(token.user.url),
    username: token.user.username,
    expiresAt: new Date(token.expiresAt),
  };
}

export const isExpired = (s: Session) => s.expiresAt.getTime() <= Date.now();