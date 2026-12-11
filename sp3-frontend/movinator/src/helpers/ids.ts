export function idFromUrl(url: string): string {
  return url.replace(/\/+$/, '').split('/').pop() ?? '';
}