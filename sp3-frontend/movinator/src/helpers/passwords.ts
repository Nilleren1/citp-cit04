export const PASSWORD_HINT = "At least 8 characters, including a number and a symbol.";

/** What is wrong with a new password, or null. The server checks the same rule. */
export function passwordProblem(password: string): string | null {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/\d/.test(password)) return "Add a number.";
  if (!/[^\p{L}\p{N}\s]/u.test(password)) return "Add a symbol, e.g. ! or ?.";
  return null;
}