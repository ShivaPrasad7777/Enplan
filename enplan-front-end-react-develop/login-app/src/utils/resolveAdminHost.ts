const resolveAdminHost = () => {
  const trimTrailingSlashes = (s: string) => {
    if (!s) return s;
    let end = s.length;
    while (end > 0 && s.charAt(end - 1) === '/') end--;
    return s.slice(0, end);
  };

  const buildAdminUrl = (base: string) => {
    const trimmed = trimTrailingSlashes(base) || base;
    return trimmed.endsWith('/admin') ? trimmed : `${trimmed}/admin`;
  };

  const explicit = process.env.REACT_APP_ADMIN_HOST;
  if (explicit) {
    try {
      const u = new URL(explicit, window.location.href);
      // Trim trailing slashes from pathname without using a regex to avoid ReDoS concerns
      const pathname = u.pathname && u.pathname !== '/' ? trimTrailingSlashes(u.pathname) : '';
      const base = u.origin + (pathname || '');
      return buildAdminUrl(base);
    } catch (e) {
      return buildAdminUrl(explicit);
    }
  }

  // Prefer redirecting to the current page origin's /admin so the app
  // follows the host the user used to access the login page (IP or domain).
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/admin`;
  }

  const stripRemoteEntry = (v?: string) => {
    if (!v) return undefined;
    const lower = v.toLowerCase();
    const suffix = 'remoteentry.js';
    return lower.endsWith(suffix) ? v.slice(0, v.length - suffix.length) : v;
  };

  const candidates = [
    process.env.REACT_APP_ADMIN_API_URL,
    stripRemoteEntry(process.env.REACT_APP_ADMIN_API_URL),
    process.env.REMOTE_ADMIN_URL
  ].filter(Boolean) as string[];

  for (const c of candidates) {
    try {
      const u = new URL(c, window.location.href);
      return `${u.origin}/admin`;
    } catch (e) {
      // ignore and try next
    }
  }

  return 'https://localhost:3000/admin';
};

export default resolveAdminHost;
