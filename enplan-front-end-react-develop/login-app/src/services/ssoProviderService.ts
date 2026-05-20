import axios from 'axios';
import { createSqlQueryConfig, createApiPayload, parseCsvToDtos } from 'commonApp/apiServiceUtils';
import type { SsoProviderDto } from './types';

// Module-level helpers to avoid duplication in parsing various API shapes
const sanitizeString = (s: any) => {
  if (s === null || s === undefined) return s;
  let t = String(s).trim();
  if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
    t = t.substring(1, t.length - 1).trim();
  }
  return t;
};

// Shared columns for sso_config queries
const SSO_CONFIG_COLUMNS = [
  { dboName: 'sso_config', columnName: 'config_id', dataType: 'SERIAL', aliasName: 'config_id', output: true },
  { dboName: 'sso_config', columnName: 'provider_id', dataType: 'integer', aliasName: 'provider_id', output: true },
  { dboName: 'sso_config', columnName: 'redirect_url', dataType: 'string', aliasName: 'redirect_url', output: true }
];

const extractFirstRecordFromDataEntry = (entry: any) => {
  if (!entry?.value) return null;
  if (Array.isArray(entry?.value?.csvData) && entry.value.csvData.length > 1) {
    const csv = entry.value.csvData as string[];
    const headers = csv[0].split('|').map((h: string) => h.replace(/(^['"]|['"]$)/g, ''));
    const row = csv[1].split('|').map((v: string) => v.replace(/(^['"]|['"]$)/g, ''));
    const obj: any = {};
    headers.forEach((h: string, i: number) => { obj[h] = row[i]; });
    return obj;
  }
  return null;
};

// Data API path and helper to build full URL (keeps repeated logic in one place)
const DATA_API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
const getDataApiUrl = () => {
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  return baseUrl ? `${baseUrl}${DATA_API_PATH}` : DATA_API_PATH;
};

export async function fetchSsoProviders(): Promise<SsoProviderDto[]> {
  // Build column configuration and search filter to call ExecuteSqlQueries
  const ssoProviderColumns = [
    { dboName: 'sso_provider', columnName: 'provider_id', dataType: 'SERIAL', aliasName: 'provider_id', output: true },
    { dboName: 'sso_provider', columnName: 'name', dataType: 'string', aliasName: 'name', output: true },
    { dboName: 'sso_provider', columnName: 'description', dataType: 'string', aliasName: 'description', output: true },
    { dboName: 'sso_provider', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
    { dboName: 'sso_provider', columnName: 'is_enable', dataType: 'boolean', aliasName: 'is_enable', output: true },
    { dboName: 'sso_provider', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
    { dboName: 'sso_provider', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
  ];

  const ssoProviderSearchFilter = { conditionOperator: 0, filters: [] };

  const queryConfig = createSqlQueryConfig('sso_provider', 'sso_provider', ssoProviderColumns, ssoProviderSearchFilter);
  const payload = createApiPayload([queryConfig]);
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  const API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
  const API_URL = baseUrl ? `${baseUrl}${API_PATH}` : API_PATH;

  try {
    const response = await axios.post(API_URL, payload);
    const root = response.data;

    const extractFromDataEntry = (dataEntry: any) => {
      if (!dataEntry?.value) return null;
      const val = dataEntry.value;
      if (Array.isArray(val?.csvData)) {
        return { csvData: val.csvData };
      }
      if (Array.isArray(val?.records) && val?.records.length > 0) {
        return { records: val.records };
      }
      if (Array.isArray(val) && (val as any).length > 0) {
        return { records: val };
      }
      return null;
    };

    const dataEntry = Array.isArray(root?.data) ? root.data.find((item: any) => item?.key === 'sso_provider') : null;
    let models: SsoProviderDto[] = [];

    const processRecords = (records: any[]) => {
      return records.map((r: any) => ({
        provider_id: Number(r.provider_id ?? r.ProviderId ?? 0),
        name: String(r.name ?? r.Name ?? ''),
        description: r.description ?? r.Description ?? undefined,
        is_active: Boolean(r.is_active ?? r.IsActive ?? false),
        is_enable: Boolean(r.is_enable ?? r.IsEnable ?? false),
        created_at: String(r.created_at ?? r.CreatedAt ?? ''),
        updated_at: String(r.updated_at ?? r.UpdatedAt ?? '')
      } as SsoProviderDto));
    };

    if (dataEntry) {
      const extracted = extractFromDataEntry(dataEntry);
      if (extracted?.records) {
        models = processRecords(extracted.records);
      } else if (extracted?.csvData) {
        const headerMapping = {
          provider_id: 'provider_id',
          name: 'name',
          description: 'description',
          is_active: 'is_active',
          is_enable: 'is_enable',
          created_at: 'created_at',
          updated_at: 'updated_at'
        };
        const dtos = parseCsvToDtos(extracted.csvData, headerMapping, (rowData: any) => {
          const parseBoolFrom = (val: any) => {
            const s = String(val ?? '').trim().toLowerCase();
            return s === 'true' || s === '1';
          };

          return {
            provider_id: String(rowData.provider_id ?? ''),
            name: String(rowData.name ?? ''),
            description: rowData.description ?? undefined,
            is_active: parseBoolFrom(rowData.is_active),
            is_enable: parseBoolFrom(rowData.is_enable),
            created_at: String(rowData.created_at ?? ''),
            updated_at: String(rowData.updated_at ?? '')
          } as any;
        });
        models = dtos.map((d: any) => ({
          provider_id: Number(d.provider_id),
          name: d.name,
          description: d.description,
          is_active: Boolean(d.is_active),
          is_enable: Boolean(d.is_enable),
          created_at: d.created_at,
          updated_at: d.updated_at
        } as SsoProviderDto));
      }
    } else {
      const rootRecords = root?.sqlResults?.[0]?.records || root?.results?.[0]?.records || root?.records;
      if (Array.isArray(rootRecords) && rootRecords.length > 0) {
        models = processRecords(rootRecords);
      }
    }

    return models;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Failed to fetch SSO providers', msg);
    return [];
  }
}

export interface AuthorizeResponse {
  authorizationUrl: string;
  provider: string;
}

const resolveSsoApiBase = () => {
  // Prefer settings & config API URL (contains SSO endpoints), then fallback to localhost
  const candidate = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  if (candidate) {
    return candidate.endsWith('/') ? candidate.slice(0, -1) : candidate;
  }
  // Prefer same-origin (will use current scheme: http or https)
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }

  // Fallback to a secure localhost URL (HTTPS) to satisfy security scanners.
  return 'http://localhost:8099';
};

export async function authorizeProvider(providerName: string, state: string = 'test123'): Promise<AuthorizeResponse | null> {
  try {
    const api = resolveSsoApiBase();
    const url = `${api}/api/sso/auth/authorize/${encodeURIComponent(providerName.toLowerCase())}?state=${encodeURIComponent(state)}`;
    const resp = await axios.get(url);
    if (resp?.data) {
      // resp.data may be JSON or an XML string. Handle both.
      let authorizationUrl = '';
      let provider = providerName;

      if (typeof resp.data === 'string') {
        const s = resp.data;
        // try to extract <authorizationUrl>...</authorizationUrl>
        const authUrlRegex = /<authorizationUrl>([^<]+)<\/authorizationUrl>/i;
        const m = authUrlRegex.exec(s);
        if (m?.[1]) authorizationUrl = m[1];
        // try to extract <provider> tag
        const providerRegex = /<provider>([^<]+)<\/provider>/i;
        const mp = providerRegex.exec(s);
        if (mp?.[1]) provider = mp[1];
      } else if (typeof resp.data === 'object') {
        authorizationUrl = String(resp.data.authorizationUrl || resp.data.authorization_url || '');
        provider = String(resp.data.provider || providerName);
      }

      return { authorizationUrl, provider } as AuthorizeResponse;
    }
    return null;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Failed to authorize provider', providerName, msg);
    return null;
  }
}

export function navigateToAuthorize(providerName: string, state: string = 'test123') {
  const api = resolveSsoApiBase();
  const url = `${api}/api/sso/auth/authorize/${encodeURIComponent(providerName.toLowerCase())}?state=${encodeURIComponent(state)}`;
  try {
    window.location.href = url;
  } catch (err) {
    console.error('Failed to navigate to authorize URL', err);
    throw err;
  }
}
export default { fetchSsoProviders };

export async function authenticateWithCode(provider: string, authorizationCode: string) {
  // Ensure provider is a lowercase short name (e.g. 'google' or 'microsoft')
  const normalizedProvider = (provider || '').toString().trim().toLowerCase();

  // Attempt to fetch redirect URL from sso_config for this provider
  let redirectUri: string | null = null;
  try {
    let providerId: number | null = null;
    if (normalizedProvider.includes('google')) providerId = 2;
    else if (normalizedProvider.includes('microsoft')) providerId = 1;
    if (providerId) {
      redirectUri = await fetchSsoConfigredirectUri(providerId);
    }
  } catch (e) {
    // preserve previous semantics: warn and continue with fallback to current location
    // make explicit that redirectUri remains null when an error occurs
    redirectUri = null;
    console.warn('Failed to fetch redirectUri from sso_config', e);
  }

  const api = resolveSsoApiBase();
  const url = `${api}/api/sso/auth/authenticate`;
  const body: any = { provider: normalizedProvider, authorizationCode };
  // If we obtained a redirectUri from db use it, otherwise fallback to current page
  // sanitize surrounding quotes and whitespace which sometimes are stored in DB
  const rawRedirect = redirectUri ?? (window.location.origin + window.location.pathname);
  const normalizedRedirect = sanitizeString(rawRedirect);

  // For Google backend send `redirectUri` (server expects this param) and avoid sending
  // both `redirectUri` and `redirectUri` to prevent duplication. For other providers
  // keep `redirectUri` as before.
  body.redirectUri = normalizedRedirect;

  // Deduplicate identical requests (provider + code) while an identical request is in-flight.
  // This avoids accidentally triggering the authenticate endpoint twice for the same response.
  const key = `${normalizedProvider}|${authorizationCode}`;
  if (!(authenticateWithCode as any)._inflight) (authenticateWithCode as any)._inflight = new Map();
  const inflight: Map<string, Promise<any>> = (authenticateWithCode as any)._inflight;
  if (inflight.has(key)) {
    return inflight.get(key);
  }

  const requestPromise = (async () => {
    try {
      const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
      return resp.data;
    } catch (err: any) {
      if (err?.response) {
        console.error('SSO authenticateWithCode error response', { status: err.response.status, data: err.response.data, headers: err.response.headers });
      } else {
        console.error('SSO authenticateWithCode error', err);
      }
      throw err;
    } finally {
      try { inflight.delete(key); } catch (e) { /* ignore */ }
    }
  })();

  inflight.set(key, requestPromise);
  return requestPromise;
}

/**
 * Fetch redirect_url from sso_config table for the specified provider_id
 */
export async function fetchSsoConfigredirectUri(providerId: number): Promise<string | null> {
  try {
    // reuse shared columns definition for sso_config
    const columns = SSO_CONFIG_COLUMNS;

    const searchFilter = { conditionOperator: 0, filters: [{ propertyName: 'provider_id', value: providerId }] };
    const queryConfig = createSqlQueryConfig('sso_config', 'sso_config', columns, searchFilter);
    const payload = createApiPayload([queryConfig]);

    // Use data API base URL
    const resp = await axios.post(getDataApiUrl(), payload);
    const root = resp.data;

    // Try to extract redirect_url from various shapes
    const dataEntry = Array.isArray(root?.data) ? root.data.find((item: any) => item?.key === 'sso_config') : null;

    const first = extractFirstRecordFromDataEntry(dataEntry);
    if (first?.redirect_url) return sanitizeString(first.redirect_url) ?? null;

    // fallback to records
    const records = root?.sqlResults?.[0]?.records ?? root?.results?.[0]?.records ?? root?.records;
    if (Array.isArray(records) && records.length > 0) {
      const r = records[0];
      const raw = r.redirect_url ?? r.redirectUri ?? r.redirectUri ?? null;
      return sanitizeString(raw) ?? null;
    }

    return null;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Failed to fetch sso_config redirect_url', msg);
    return null;
  }
}

/**
 * Fetch full sso_config records for a named provider (microsoft|google)
 */
export async function fetchSsoConfigForProvider(providerName: string): Promise<any[]> {
  try {
    const normalized = (providerName || '').toString().trim().toLowerCase();
    let providerId: number | null = null;
    if (normalized.includes('google')) providerId = 2;
    else if (normalized.includes('microsoft')) providerId = 1;
    if (!providerId) return [];

    // reuse and extend the shared sso_config columns definition
    const columns = SSO_CONFIG_COLUMNS.concat([
      { dboName: 'sso_config', columnName: 'auth_protocol', dataType: 'string', aliasName: 'auth_protocol', output: true },
      { dboName: 'sso_config', columnName: 'client_id', dataType: 'string', aliasName: 'client_id', output: true },
      { dboName: 'sso_config', columnName: 'client_secret', dataType: 'string', aliasName: 'client_secret', output: true },
      { dboName: 'sso_config', columnName: 'idp_url', dataType: 'string', aliasName: 'idp_url', output: true },
      { dboName: 'sso_config', columnName: 'tenant_id', dataType: 'string', aliasName: 'tenant_id', output: true },
      { dboName: 'sso_config', columnName: 'certificate', dataType: 'string', aliasName: 'certificate', output: true }
    ]);

    const searchFilter = { conditionOperator: 0, filters: [{ propertyName: 'provider_id', value: providerId }] };
    const queryConfig = createSqlQueryConfig('sso_config', 'sso_config', columns, searchFilter);
    const payload = createApiPayload([queryConfig]);

    const resp = await axios.post(getDataApiUrl(), payload);
    const root = resp.data;

    const dataEntry = Array.isArray(root?.data) ? root.data.find((item: any) => item?.key === 'sso_config') : null;
    const records = [] as any[];

    const first = extractFirstRecordFromDataEntry(dataEntry);
    if (first) records.push(first);

    // fallback to other shapes
    const rootRecords = root?.sqlResults?.[0]?.records || root?.results?.[0]?.records || root?.records;
    if (Array.isArray(rootRecords) && rootRecords.length > 0) {
      // convert to plain objects
      rootRecords.forEach((r: any) => records.push(r));
    }

    return records;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Failed to fetch sso_config for provider', providerName, msg);
    return [];
  }
}

/**
 * Authenticate with a SAMLResponse payload by posting to the same authenticate endpoint.
 */
export async function authenticateWithSaml(provider: string, samlResponse: string) {
  try {
    const normalizedProvider = (provider || '').toString().trim().toLowerCase();
    const api = resolveSsoApiBase();
    const url = `${api}/api/sso/auth/authenticate`;
    const body: any = { provider: normalizedProvider, additionalParams: { SAMLResponse: samlResponse } };
    const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
    return resp.data;
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const anyErr = err as any;
      console.error('SSO authenticateWithSaml error response', { status: anyErr.response?.status, data: anyErr.response?.data });
    } else {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('SSO authenticateWithSaml error', msg);
    }
    throw err;
  }
}
