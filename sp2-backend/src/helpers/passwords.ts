export function passwordProblem(password: string): string | null {
  if (password.length < 8) return "Must have at least 8 characters.";
  if (!/\d/.test(password)) return "Must contain a number.";
  if (!/[^\p{L}\p{N}\s]/u.test(password)) return "Must contain a symbol, e.g. ! or ?.";
  return null;
}