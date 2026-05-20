import {
  quoteString,
  formatTimestamp,
} from '../utils/saveServiceUtils';
import { createSaveApiBody, makeSaveApiCall, logSaveSuccess, buildInitialCsvColumns } from './serviceUtils';
import { finalizeCsvAndLog } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface AuthenticatorAppConfigFormData {
  config_id?: number;
  provider_id?: number;
  client_id: string;
  client_secret: string;
  idp_url: string;
  redirect_url: string;
  auth_protocol: string;
  user_email: string;
  tenant_id?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Normalize auth protocol to lowercase if it's oauth2 (case-insensitive)
 */
export function normalizeAuthProtocol(authProtocol: string): string {
  if (!authProtocol) {
    return authProtocol;
  }
  // Case-insensitive check for oauth2
  if (authProtocol.toLowerCase() === 'oauth2') {
    return 'oauth2';
  }
  return authProtocol;
}

/**
 * Build CSV for authenticator app config save/update
 */
export function buildAuthenticatorAppConfigCsv(
  form: AuthenticatorAppConfigFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = buildInitialCsvColumns(op, form.config_id?.toString());

  // Provider ID (default to 1)
  const providerId = form.provider_id ?? 1;
  columns.push({ name: 'provider_id', include: true, value: providerId.toString() });

  // Client ID (required)
  if (form.client_id) {
    columns.push({ name: 'client_id', include: true, value: quoteString(form.client_id) });
  }

  // Client Secret (required)
  if (form.client_secret) {
    columns.push({ name: 'client_secret', include: true, value: quoteString(form.client_secret) });
  }

  // IdP URL (required)
  if (form.idp_url) {
    columns.push({ name: 'idp_url', include: true, value: quoteString(form.idp_url) });
  }

  // Redirect URL (required)
  if (form.redirect_url) {
    columns.push({ name: 'redirect_url', include: true, value: quoteString(form.redirect_url) });
  }

  // Auth Protocol (required) - normalize to lowercase if oauth2
  const normalizedAuthProtocol = normalizeAuthProtocol(form.auth_protocol);
  if (normalizedAuthProtocol) {
    columns.push({ name: 'auth_protocol', include: true, value: quoteString(normalizedAuthProtocol) });
  }

  // User Email (required)
  if (form.user_email) {
    columns.push({ name: 'user_email', include: true, value: quoteString(form.user_email) });
  }

  // Tenant ID (optional but should be included if provided)
  if (form.tenant_id !== undefined && form.tenant_id !== null && form.tenant_id !== '') {
    columns.push({ name: 'tenant_id', include: true, value: quoteString(form.tenant_id) });
  }

  // Add timestamp fields based on operation
  if (op === 'n') {
    columns.push({ name: 'created_at', include: true, value: formatTimestamp() });
  }
  if (op === 'u' || op === 'n') {
    columns.push({ name: 'updated_at', include: true, value: formatTimestamp() });
  }

  // Finalize CSV and perform logging using shared helper
  return finalizeCsvAndLog('BUILD AUTHENTICATOR APP CONFIG CSV', columns, {
    Operation: op,
    'Column count': columns.length,
    'Provider ID': providerId,
    'Auth Protocol': normalizedAuthProtocol,
  }, 24);
}

/**
 * Save or update authenticator app config
 */
export async function saveAuthenticatorAppConfig(
  form: AuthenticatorAppConfigFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildAuthenticatorAppConfigCsv(form, op);
  // Use table name: authenticator_app_config
  const body = createSaveApiBody(headers, row, 'authenticator_app_config', 'config_id');
  const response = await makeSaveApiCall(body, 'Save Authenticator App Config');
  logSaveSuccess('Authenticator app config', 'new', {
    'Provider ID': form.provider_id ?? 1,
    'Auth Protocol': normalizeAuthProtocol(form.auth_protocol),
    'User Email': form.user_email
  });
  return response;
}

