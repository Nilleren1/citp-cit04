// The function that builds the JSON shape of a rating from the database row.

import type { Rating } from '../data/ratings.js';
import type { RatingDto } from './types.js';
import { userUrl, titleUrl } from './shared.js';

export function toRatingDto(r: Rating, base: string): RatingDto {
  const user = userUrl(base, r.userId);
  return {
    url: `${user}/ratings/${r.tconst}`,
    user: { url: user, username: r.username },
    title: { url: titleUrl(base, r.tconst), title: r.title },
    rating: r.rating,
    review: r.review,
    createdAt: r.createdAt.toISOString(),
  };
}