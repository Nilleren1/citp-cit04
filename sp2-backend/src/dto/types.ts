// The JSON shapes the API sends and receives, shared by the backend and the frontend.
// This file holds only interfaces and type aliases, and imports nothing, so the frontend can
// import it without pulling in database code. The functions that build these shapes from
// database rows are in the other files in this folder.

// ---- Shared ----

/** A page of a list. next and prev are the urls of the neighbouring pages, or null at either end. */
export interface Page<T> {
  url: string;
  items: T[];
  limit: number;
  offset: number;
  next: string | null;
  prev: string | null;
}

// Short references to other resources, for embedding in a response.
export interface UserRef { url: string; username: string }
export interface TitleRef { url: string; title: string }
export interface PersonRef { url: string; name: string }

export interface ErrorDetail {
  field: string;
  message: string;
}

/** The body of every error response. */
export interface ApiErrorBody {
  status: number;
  error: string;
  message: string;
  details: ErrorDetail[];
}

// ---- Titles ----

/** A title in a list (an item in GET /titles and GET /titles/:tconst/similar-titles). */
export interface TitleSummaryDto {
  url: string;
  title: string;
  type: string;
  startYear: number | null;
  poster: string | null;
  averageRating: number | null;
}

/** A credit in a title's cast, with the person's url (an item in GET /titles/:tconst/cast). */
export interface CastMemberDto {
  url: string;
  name: string;
  workedOn: {
    category: string;
    characters: string[];
  };
}

/** GET /titles/:tconst. cast holds only the first few credits; the full list is at /titles/:tconst/cast. */
export interface TitleDto {
  url: string;
  title: string;
  type: string;
  originalTitle: string | null;
  isAdult: boolean | null;
  startYear: number | null;
  endYear: number | null;
  runtimeMinutes: number | null;
  averageRating: number | null;
  numVotes: number | null;
  plot: string | null;
  genres: string[];
  poster: string | null;
  cast: CastMemberDto[];
}

// ---- Persons ----

/** A person in a list (an item in GET /persons). */
export interface PersonSummaryDto {
  url: string;
  name: string;
  professions: string[];
}

/** A person's rating: the vote-weighted average of their titles' ratings (name_rating, D7). */
export interface PersonRatingDto {
  rating: number;
  numVotes: number;
  numTitles: number;
  updatedAt: string;
}

/** GET /persons/:nconst. */
export interface PersonDto {
  url: string;
  name: string;
  birthYear: number | null;
  deathYear: number | null;
  professions: string[];
  rating: PersonRatingDto | null;
}

/** GET /persons/:nconst/photo. image is the url of the photo at TMDB, or null if TMDB has none. */
export interface PersonPhotoDto {
  url: string;
  image: string | null;
}

/** An item in GET /persons/:nconst/co-players. */
export interface CoPlayerDto {
  url: string;
  name: string;
  titleCount: number;
}

/** An item in GET /persons/:nconst/words. A word is not a resource, so it has no url. */
export interface PersonWordDto {
  word: string;
  frequency: number;
}

// ---- Ratings ----

/** A user's rating of a title, with an optional review. */
export interface RatingDto {
  url: string;
  user: UserRef;
  title: TitleRef;
  rating: number;
  review: string | null;
  createdAt: string;
}

// ---- Bookmarks ----

/** The two lists a title bookmark can be in. */
export type BookmarkList = 'watched' | 'watchlist';

export interface TitleBookmarkDto {
  url: string;
  title: TitleRef;
  list: BookmarkList;
  createdAt: string;
}

export interface PersonBookmarkDto {
  url: string;
  person: PersonRef;
  createdAt: string;
}

// ---- Users ----

export interface UserDto {
  url: string;
  username: string;
  createdAt: string;
}

/** The response to POST /tokens. */
export interface TokenDto {
  token: string;
  tokenType: 'Bearer';
  expiresAt: string;
  user: UserRef;
}

/** An item in GET /users/:userId/search-history. */
export interface SearchEntryDto {
  url: string;
  query: string;
  createdAt: string;
}

/** An item in GET /trending-searches: a query and how many times it was searched. */
export interface TrendingSearchDto {
  query: string;
  count: number;
}

/** An item in GET /keywords: a word and how often it occurs in the titles that match the searched words (word_to_words, D13). */
export interface KeywordDto {
  word: string;
  frequency: number;
}

// ---- Request bodies ----
// What the API accepts, as in RequestBodies in representations.json. A body refers to another
// resource by its url, the same url the responses give.

/** The body of POST /users (signing up). password has at least 8 characters. */
export interface NewUserDto {
  username: string;
  password: string;
}

/** The body of POST /tokens (logging in). */
export interface LoginDto {
  username: string;
  password: string;
}

/** The body of PATCH /users/:userId. */
export interface UpdateUserDto {
  username: string;
}

/** The body of PUT /users/:userId/password. newPassword has at least 8 characters. */
export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

/** The body of POST /users/:userId/ratings. title is the title's url; rating is an integer from 1 to 10. */
export interface NewRatingDto {
  title: string;
  rating: number;
  review?: string | null;
}

/** The body of PUT /users/:userId/ratings/:tconst. A null or missing review keeps the old one. */
export interface UpdateRatingDto {
  rating: number;
  review?: string | null;
}

/** The body of POST /users/:userId/title-bookmarks. title is the title's url. */
export interface NewTitleBookmarkDto {
  title: string;
  list: BookmarkList;
}

/** The body of PUT /users/:userId/title-bookmarks/:tconst: moves the bookmark to the other list. */
export interface UpdateTitleBookmarkDto {
  list: BookmarkList;
}

/** The body of POST /users/:userId/person-bookmarks. person is the person's url. */
export interface NewPersonBookmarkDto {
  person: string;
}
