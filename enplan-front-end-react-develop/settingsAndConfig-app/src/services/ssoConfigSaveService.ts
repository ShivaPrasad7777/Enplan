import {
  quoteString,
  formatTimestamp,
} from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess,
  buildInitialCsvColumns,
} from './serviceUtils';
import { finalizeCsvAndLog } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface SsoConfigFormData {
  provider_id?: string; // Provider name from dropdown
  auth_protocol?: 'SAML 2.0' | 'OAuth 2.0';
  client_id?: string;
  client_secret?: string;
  idp_url?: string;
  redirect_url?: string;
  tenant_id?: string;
  config_id?: string; // For updates/deletes
  certificate?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Map provider name to providerId
 * Microsoft = 1, Google = 2
 * Handles case-insensitive matching and variations
 */
export function mapProviderNameToId(providerName: string): number {
  if (!providerName) {
    console.warn('mapProviderNameToId called with empty providerName, defaulting to Microsoft (1)');
    return 1;
  }

  // Normalize: lowercase, trim, remove spaces/underscores
  const normalizedName = providerName.toLowerCase().trim().replace(/[\s_]/g, '');

  // Prefer substring matching so variants like "Google Workspace" or "Microsoft 365"
  // correctly map to their numeric provider IDs.
  if (normalizedName.includes('google')) return 2;
  if (normalizedName.includes('microsoft') || normalizedName.includes('microsoft365') || normalizedName.includes('azure')) return 1;

  console.warn(`Unknown provider: ${providerName}, defaulting to Microsoft (1)`);
  return 1; // Default to Microsoft
}

/**
 * Map provider ID (number) to provider name
 * 1 = Microsoft 365, 2 = Google Workspace
 */
export function mapProviderIdToName(providerId: number | string): string {
  const idMap: Record<number, string> = {
    1: 'Microsoft 365',
    2: 'Google Workspace',
  };
  
  const id = typeof providerId === 'string' ? parseInt(providerId, 10) : providerId;
  const providerName = idMap[id];
  
  if (!providerName) {
    console.warn(`Unknown provider ID: ${providerId}, defaulting to Microsoft 365`);
    return 'Microsoft 365';
  }
  
  return providerName;
}

/**
 * Map auth protocol to API format
 */
export function mapAuthProtocolToApi(protocol: string): string {
  if (protocol === 'SAML 2.0') return 'saml2';
  if (protocol === 'OAuth 2.0') return 'oauth2';
  return protocol.toLowerCase().replace(/\s+/g, '');
}

/**
 * Clean and normalize certificate for base64 encoding
 * Removes invalid characters, converts escape sequences to actual characters,
 * and ensures proper formatting
 */
export function cleanCertificate(certificate: string): string {
  if (!certificate) {
    return certificate;
  }

  // Remove any leading/trailing whitespace
  let cleaned = certificate.trim();

  // First, handle escaped sequences - convert them to actual characters
  // Replace escaped newlines (\n) with actual newlines
  cleaned = cleaned.replace(/\\n/g, '\n');
  cleaned = cleaned.replace(/\\r/g, '\r');
  cleaned = cleaned.replace(/\\r\\n/g, '\r\n');
  cleaned = cleaned.replace(/\\t/g, '\t');

  // Remove any remaining backslashes (they're not valid in base64)
  // This handles cases where backslashes appear as literal characters (character code 5c)
  cleaned = cleaned.replace(/\\/g, '');

  // Remove any non-base64 characters except newlines, carriage returns, and spaces
  // Base64 characters: A-Z, a-z, 0-9, +, /, =, and whitespace (newlines, spaces, tabs)
  // Also allow hyphens and colons for PEM headers (-----BEGIN CERTIFICATE-----)
  cleaned = cleaned.replace(/[^A-Za-z0-9+/=\s\-:]/g, '');

  // Normalize line endings to \n (Unix style)
  cleaned = cleaned.replace(/\r\n/g, '\n');
  cleaned = cleaned.replace(/\r/g, '\n');

  // Remove any trailing newlines and spaces, but keep the certificate content
  cleaned = cleaned.trim();

  return cleaned;
}

/**
 * Build CSV for SSO config save/update
 */
export function buildSsoConfigCsv(form: SsoConfigFormData, op: OperationType = 'n'): { headers: string; row: string } {
  const addColumn = (name: string, value: string, include: boolean = true) => {
    columns.push({ name, include, value });
  };

  const addSharedFields = (providerId: number | null, authProtocol: string | null) => {
    if (providerId) addColumn('provider_id', String(providerId));
    if (authProtocol) addColumn('auth_protocol', quoteString(authProtocol));
    if (form.idp_url) addColumn('idp_url', quoteString(form.idp_url));
    // tenant_id is shared between both protocols - include it if it has a value (outside protocol-specific blocks)
    // This ensures it's preserved regardless of which protocol is selected
    if (form.tenant_id !== undefined && form.tenant_id !== null && form.tenant_id !== '') {
      addColumn('tenant_id', quoteString(form.tenant_id));
    }
  };

  const addUpdateProtocolFields = (isOAuth: boolean, isSaml: boolean) => {
    if (isOAuth) {
      // Include OAuth fields with values or NULL
      addColumn('client_id', quoteString(form.client_id));
      addColumn('client_secret', quoteString(form.client_secret));
      addColumn('redirect_url', quoteString(form.redirect_url));
      // tenant_id is already included above (shared between protocols)
      // Set SAML-specific field to NULL
      addColumn('certificate', 'NULL');
      return;
    }

    if (isSaml) {
      // SAML-specific fields
      // Clean the certificate before saving to ensure it's valid base64
      const cleanedCertificate = form.certificate ? cleanCertificate(form.certificate) : null;
      addColumn('certificate', quoteString(cleanedCertificate));
      // Set OAuth-specific fields to NULL
      addColumn('client_id', 'NULL');
      addColumn('client_secret', 'NULL');
      // For SAML flows we may still need to store a Redirect/ACS URL (especially for Microsoft)
      // Include provided redirect_url for Microsoft (providerId === 1); otherwise set to NULL
      if (providerId === 1 && form.redirect_url) {
        addColumn('redirect_url', quoteString(form.redirect_url));
      } else {
        addColumn('redirect_url', 'NULL');
      }
      return;
    }

    // Protocol not specified or unknown - include fields as provided
    if (form.client_id !== undefined) addColumn('client_id', quoteString(form.client_id));
    if (form.client_secret !== undefined) addColumn('client_secret', quoteString(form.client_secret));
    if (form.redirect_url !== undefined) addColumn('redirect_url', quoteString(form.redirect_url));
    if (form.certificate !== undefined) {
      const cleanedCertificate = form.certificate ? cleanCertificate(form.certificate) : null;
      addColumn('certificate', quoteString(cleanedCertificate));
    }
  };

  const addNewFields = () => {
    // New operation: only include fields that have values
    if (form.client_id) addColumn('client_id', quoteString(form.client_id));
    if (form.client_secret) addColumn('client_secret', quoteString(form.client_secret));
    if (form.redirect_url) addColumn('redirect_url', quoteString(form.redirect_url));
    if (form.certificate) {
      // Clean the certificate before saving to ensure it's valid base64
      const cleanedCertificate = cleanCertificate(form.certificate);
      addColumn('certificate', quoteString(cleanedCertificate));
    }
  };

  const addTimestamps = () => {
    if (op === 'n') addColumn('created_at', formatTimestamp());
    if (op === 'u' || op === 'n') addColumn('updated_at', formatTimestamp());
  };

  const columns: Array<{ name: string; include: boolean; value: string }> = buildInitialCsvColumns(op, form.config_id);

  // Map provider name to providerId
  const providerId = form.provider_id ? mapProviderNameToId(form.provider_id) : null;

  // Map auth protocol to API format
  const authProtocol = form.auth_protocol ? mapAuthProtocolToApi(form.auth_protocol) : null;

  // Determine which protocol is selected (normalize for comparison)
  const isSaml = form.auth_protocol === 'SAML 2.0';
  const isOAuth = form.auth_protocol === 'OAuth 2.0';

  addSharedFields(providerId, authProtocol);

  // For update operations, explicitly set protocol-specific fields to NULL when not relevant
  // For new operations, only include fields that have values
  if (op === 'u') {
    // Update operation: explicitly set all protocol-specific fields
    addUpdateProtocolFields(isOAuth, isSaml);
  } else {
    addNewFields();
  }

  // timestamps
  addTimestamps();

  return finalizeCsvAndLog('BUILD SSO CONFIG CSV', columns, {
    'Operation': op,
    'Column count': columns.length,
    'Provider ID': providerId,
    'Protocol': form.auth_protocol
  }, 24);
}

/**
 * Save SSO configuration (create or update)
 */
export async function saveSsoConfig(form: SsoConfigFormData, op: OperationType = 'n') {
  const { headers, row } = buildSsoConfigCsv(form, op);
  // Use table name without schema prefix: sso_config
  const body = createSaveApiBody(headers, row, 'sso_config', 'config_id');
  const response = await makeSaveApiCall(body, 'Save SSO Configuration');
  logSaveSuccess('SSO configuration', form.provider_id ?? 'new', {
    'Provider': form.provider_id,
    'Protocol': form.auth_protocol
  });
  return response;
}

