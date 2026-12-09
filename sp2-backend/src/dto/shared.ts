// Url helpers shared by the DTO builders. The DTO types themselves are in types.ts.
// Resources link to each other with absolute urls instead of exposing raw ids.

// The urls of single resources and of a title search. base is BASE_URL.
export const userUrl = (base: string, userId: number) => `${base}/users/${userId}`;
export const titleUrl = (base: string, tconst: string) => `${base}/titles/${tconst}`;
export const personUrl = (base: string, nconst: string) => `${base}/persons/${nconst}`;
export const titleSearchUrl = (base: string, params: Record<string, string>) => `${base}/titles?${new URLSearchParams(params)}`;