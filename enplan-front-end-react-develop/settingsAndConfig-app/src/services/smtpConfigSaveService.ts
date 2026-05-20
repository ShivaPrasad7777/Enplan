import { quoteString } from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  logSaveSuccess,
  makeSaveApiCall,
} from './serviceUtils';
import { finalizeCsvAndLog, addIdColumn, addIsActiveColumn, addTimestamps } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface SmtpConfigFormData {
  id?: number;
  provider: string;
  smtp_server: string;
  port: number;
  encryption: string;
  username: string;
  // Only include password when user changed/entered it. Do NOT pre-populate from server.
  password?: string;
  // Client-to-server signal indicating whether password was changed.
  passwordChanged?: boolean;
  from_email?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

// Backward-compatible DTO for updates. password is optional and passwordChanged
// signals whether the client intends to update the stored secret.
export type SMTPConfigUpdate = {
  provider: string;
  smtp_server: string;
  port: number;
  encryption: string;
  username?: string;
  password?: string;
  passwordChanged?: boolean;
  from_email?: string;
  is_active?: boolean;
  id?: number;
};

/**
 * Build CSV for SMTP config save/update
 */
export function buildSmtpConfigCsv(
  form: SmtpConfigFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // Add ID column
  addIdColumn(columns, op, form.id);

  // Required fields
  columns.push({ name: 'provider', include: true, value: quoteString(form.provider ?? '') });
  columns.push({ name: 'smtp_server', include: true, value: quoteString(form.smtp_server ?? '') });
  columns.push({ name: 'port', include: true, value: (form.port !== undefined && form.port !== null) ? String(form.port) : '0' });
  columns.push({ name: 'encryption', include: true, value: quoteString(form.encryption ?? '') });
  columns.push({ name: 'username', include: true, value: quoteString(form.username ?? '') });

  // Password and flag
  columns.push({ name: 'password', include: true, value: quoteString(form.password ?? '') });

  // From email
  const fromEmail = form.from_email ?? form.username ?? '';
  columns.push({ name: 'from_email', include: true, value: quoteString(fromEmail) });

  // is_active
  addIsActiveColumn(columns, form.is_active, true, op);

  // timestamps
  addTimestamps(columns, op);

  return finalizeCsvAndLog('BUILD SMTP CONFIG CSV', columns, {
    Operation: op,
    'Column count': columns.length,
    Provider: form.provider,
  }, 24);
}

/**
 * Save or update SMTP configuration using DotNet API (CSV format)
 * This follows the same pattern as other save services (SSO, MFA, etc.)
 */
export async function saveSmtpConfig(
  form: SmtpConfigFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildSmtpConfigCsv(form, op);
  // Use table name: smtp_config
  // Use id as uniqueColumn
  const body = createSaveApiBody(headers, row, 'smtp_config', 'id');
  // Log the full body for diagnostic purposes (helps debug DATA_SERVICES_028)
  try {
    console.log('Save SMTP Configuration - final request body:', JSON.stringify(body));
  } catch (e) {
    console.log('Save SMTP Configuration - final request body (stringify failed)', body);
  }

  const response = await makeSaveApiCall(body, 'Save SMTP Configuration');
  logSaveSuccess('SMTP configuration', form.provider || 'new', {
    'Provider': form.provider,
    'SMTP Server': form.smtp_server,
    'Port': form.port,
    'Encryption': form.encryption
  });
  return response;
}

