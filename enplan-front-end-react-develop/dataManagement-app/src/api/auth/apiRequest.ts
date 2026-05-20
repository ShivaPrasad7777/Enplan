import nifiClient, { setAuthToken } from '../../http/nifiClient';
import { fetchNiFiToken } from '../nifi';

const NIFI_USERNAME = process.env.REACT_APP_NIFI_USERNAME ?? process.env.NIFI_USERNAME ?? '';
const NIFI_PASSWORD = process.env.REACT_APP_NIFI_PASSWORD ?? process.env.NIFI_PASSWORD ?? '';

/**
 * Clear cached authentication token.
 * Kept for compatibility with existing callers.
 */
export function clearAuthToken(): void {
  setAuthToken(null);
}

/**
 * Generic API request wrapper kept for compatibility. Delegates to the
 * centralized `nifiClient` instance which handles Authorization, CSRF
 * header injection, warmup+retry on 403, and withCredentials.
 *
 * Signature preserved: apiRequest(url, method?, data?)
 */
export const apiRequest = async (
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  data?: any
): Promise<any> => {
  // If caller expects authentication step via /api/authenticate, honor it
  if (url.includes('/api/authenticate')) {
    if (NIFI_USERNAME && NIFI_PASSWORD) {
      const token = await fetchNiFiToken(NIFI_USERNAME, NIFI_PASSWORD);
      if (token) setAuthToken(token);
    }
    return { message: 'Authentication successful' };
  }


  let finalUrl = url;
  if (finalUrl.startsWith('/nifi-api')) finalUrl = finalUrl.replace(/^\/nifi-api/, '');

  const resp = await nifiClient.request({ url: finalUrl, method, data });
  return resp && (resp as any).data ? (resp as any).data : resp;
};
