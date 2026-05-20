export const CSRF_COOKIE_NAME = (process.env.CSRF_COOKIE_NAME as string) || '__Secure-Request-Token';
export const CSRF_HEADER_NAME = (process.env.CSRF_HEADER_NAME as string) || 'Request-Token';
export const X_REQUESTED_BY = (process.env.NIFI_X_REQUESTED_BY as string) || 'web-client';

let csrfValue: string | null = null;

export const getCsrf = (): string | null => csrfValue;
export const setCsrf = (v: string | null): void => {
  csrfValue = v;
  if (v) {
    console.log('CSRF cached: ', v);
  }
};

export function readCookie(name: string): string | null {
  try {
    if (typeof document === 'undefined' || !document.cookie) return null;
    const cookies = document.cookie.split(';').map((c) => c.trim());
    for (const c of cookies) {
      if (!c) continue;
      const [k, ...rest] = c.split('=');
      if (k === name) return decodeURIComponent(rest.join('='));
    }
    return null;
  } catch (e) {
    return null;
  }
}

export function readCsrfFromHeaders(headers: Record<string, any> | undefined): string | null {
  if (!headers) return null;
  const lower = Object.keys(headers).reduce<Record<string, any>>((acc, k) => {
    acc[k.toLowerCase()] = headers[k];
    return acc;
  }, {} as Record<string, any>);
  // Accept multiple possible header names that upstreams may use.
  return (
    lower[CSRF_HEADER_NAME.toLowerCase()] ||
    lower['x-request-token'] ||
    lower['x-csrf-token'] ||
    // nginx may expose the raw upstream Set-Cookie value in a custom header
    // (e.g. X-Upstream-Set-Cookie). Parse that and extract the token if present.
    parseTokenFromUpstreamSetCookie(lower['x-upstream-set-cookie']) ||
    null
  );
}

function parseTokenFromUpstreamSetCookie(val: any): string | null {
  if (!val || typeof val !== 'string') return null;
  try {
    const m = /__Secure-Request-Token=([^;\s]+)/i.exec(val);
    return m ? decodeURIComponent(m[1]) : null;
  } catch (e) {
    return null;
  }
}

