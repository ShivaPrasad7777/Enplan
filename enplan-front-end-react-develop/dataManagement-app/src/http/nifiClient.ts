import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {
  CSRF_COOKIE_NAME,
  CSRF_HEADER_NAME,
  X_REQUESTED_BY,
  getCsrf,
  setCsrf,
  readCookie,
  readCsrfFromHeaders,
} from './csrf';

const baseURL = typeof window !== 'undefined' ? `${window.location.origin}/nifi-api` : '/nifi-api';

const client: AxiosInstance = axios.create({ baseURL, withCredentials: true });

export function setAuthToken(token: string | null): void {
  if (token) client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete client.defaults.headers.common['Authorization'];
}

export async function warmupCurrentUser(): Promise<void> {
  try {
    const resp = await client.get('/flow/current-user', { withCredentials: true });
    const cookieVal = readCookie(CSRF_COOKIE_NAME);
    if (cookieVal) {
      setCsrf(cookieVal);
      return;
    }
    const headerVal = readCsrfFromHeaders((resp as any).headers);
    if (headerVal) setCsrf(headerVal);
  } catch (e) {}
}

function isUnsafeMethod(method: string): boolean {
  const m = (method ?? 'get').toString().toLowerCase();
  return ['post', 'put', 'patch', 'delete'].includes(m);
}

function ensureXRequestedBy(headers: Record<string, any> | undefined): void {
  if (!headers) return;
  if (!headers['X-Requested-By']) headers['X-Requested-By'] = X_REQUESTED_BY;
}

function setCsrfHeaders(headers: Record<string, any> | undefined): void {
  if (!headers) return;
  const csrf = getCsrf();
  if (!csrf) return;
  headers[CSRF_HEADER_NAME] = csrf;
  if (!headers['X-Request-Token']) headers['X-Request-Token'] = csrf;
  if (!headers['csrf-token']) headers['csrf-token'] = csrf;
}

async function tryWarmupAndRetry(orig: any, requester: (cfg: any) => Promise<any>): Promise<any> {
  orig._retry = true;
  try {
    await warmupCurrentUser();
    const csrf = getCsrf();
    if (csrf) {
      orig.headers = orig.headers ?? {};
      setCsrfHeaders(orig.headers);
      return requester(orig);
    }
  } catch (e) {
    const rej = e instanceof Error ? e : new Error(String(e));
    return Promise.reject(rej);
  }
  return null;
}

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (isUnsafeMethod(config.method ?? 'get')) {
    config.headers = config.headers ?? {};
    ensureXRequestedBy(config.headers as Record<string, any>);
    setCsrfHeaders(config.headers as Record<string, any>);
  }
  return config;
});

client.interceptors.response.use(
  (r) => r,
  async (error) => {
    const orig: any = error?.config;
    const status = error?.response?.status;
    const method = (orig?.method ?? '').toString().toLowerCase();
    if (status === 403 && isUnsafeMethod(method) && !getCsrf() && !orig._retry) {
      const res = await tryWarmupAndRetry(orig, (cfg) => client.request(cfg));
      if (res) return res;
    }
    const rej = error instanceof Error ? error : new Error(String(error));
    return Promise.reject(rej);
  }
);

export default client;

/**
 * Attach global axios interceptors so any direct axios calls to /nifi-api
 * automatically include NiFi CSRF and X-Requested-By headers.
 * Call this once at app startup (e.g. in src/App.tsx).
 */
export function attachGlobalAxiosHandlers(): void {
  // Request: add headers for any request targeting /nifi-api
  axios.interceptors.request.use((config) => {
    try {
      const url = config?.url ?? '';
      if (typeof url === 'string' && url.includes('/nifi-api')) {
        config.headers = config.headers ?? {};
        if (isUnsafeMethod(config.method ?? 'get')) {
          ensureXRequestedBy(config.headers as Record<string, any>);
          setCsrfHeaders(config.headers as Record<string, any>);
        }
      }
    } catch (e) {
      // ignore
    }
    return config;
  });

  // Response: on 403, try warmup and retry once for requests to /nifi-api
  axios.interceptors.response.use(
    (r) => r,
    async (error) => {
      try {
        const orig = error?.config;
        const status = error?.response?.status;
        const url = orig?.url ?? '';
        const method = (orig?.method ?? '').toString().toLowerCase();
        if (status === 403 && typeof url === 'string' && url.includes('/nifi-api') && isUnsafeMethod(method) && !orig._nifi_retry) {
          if (!orig._nifi_retry) {
            const res = await tryWarmupAndRetry(orig, (cfg) => axios.request(cfg));
            if (res) return res;
          }
        }
      } catch (e) {
        const rej = e instanceof Error ? e : new Error(String(e));
        return Promise.reject(rej);
      }
      const rej = error instanceof Error ? error : new Error(String(error));
      return Promise.reject(rej);
    }
  );
}

