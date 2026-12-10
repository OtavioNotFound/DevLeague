// Only known workspace destinations are accepted after sign-in. Never redirect off-site.
export function safeDestination(value, fallback = '/home') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || (/[\\\s]/.test(value) || [...value].some(char => char.charCodeAt(0) < 32))) return fallback;
  try {
    const url = new URL(value, 'https://devleague.invalid');
    const valid = ['/home', '/dashboard', '/practice', '/collections', '/education'].includes(url.pathname) || /^\/practice\/[a-zA-Z0-9_-]+$/.test(url.pathname);
    if (url.origin !== 'https://devleague.invalid' || !valid || url.searchParams.has('mode')) return fallback;
    return url.pathname + url.search + url.hash;
  } catch { return fallback; }
}
export const isWorkspace = path => ['/home','/dashboard','/practice','/collections','/education'].includes(path) || path.startsWith('/practice/');
export const loginHref = destination => '/login?next=' + encodeURIComponent(safeDestination(destination));
