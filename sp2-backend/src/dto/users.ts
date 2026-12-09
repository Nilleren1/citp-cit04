// The function that builds the JSON shape of a user from the database row.

import type { User } from '../data/users.js';
import type { UserDto } from './types.js';
import { userUrl } from './shared.js';

export function toUserDto(u: User, base: string): UserDto {
  return { url: userUrl(base, u.userId), username: u.username, createdAt: u.createdAt.toISOString() };
}