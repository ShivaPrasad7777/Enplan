import { quoteString } from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess
} from './serviceUtils';
import { finalizeCsvAndLog, addIdColumn, addIsActiveColumn, addTimestamps, pushOptionalQuoted } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface EmailGatewayCredentialsFormData {
  id?: number;
  gateway_name?: string;
  client_id?: string;
  idp_url?: string;
  api_token: string;
  from_email: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for email gateway credentials save/update
 */
export function buildEmailGatewayCredentialsCsv(
  form: EmailGatewayCredentialsFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // ID handling
  addIdColumn(columns, op, form.id);

  // Optional quoted fields
  pushOptionalQuoted(columns, 'gateway_name', form.gateway_name);
  pushOptionalQuoted(columns, 'client_id', form.client_id);
  pushOptionalQuoted(columns, 'idp_url', form.idp_url);

  // Required fields (API token / from email) - keep same quoting behavior
  if (form.api_token) {
    columns.push({ name: 'api_token', include: true, value: quoteString(form.api_token) });
  }
  if (form.from_email) {
    columns.push({ name: 'from_email', include: true, value: quoteString(form.from_email) });
  }

  // is_active and timestamps
  addIsActiveColumn(columns, form.is_active, true, op);
  addTimestamps(columns, op);

  return finalizeCsvAndLog('BUILD EMAIL GATEWAY CREDENTIALS CSV', columns, {
    Operation: op,
    'Column count': columns.length,
    'From Email': form.from_email,
  }, 24);
}

/**
 * Save or update email gateway credentials
 */
export async function saveEmailGatewayCredentials(
  form: EmailGatewayCredentialsFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildEmailGatewayCredentialsCsv(form, op);
  // Use table name: email_gateway_credentials
  const body = createSaveApiBody(headers, row, 'email_gateway_credentials', 'id');
  const response = await makeSaveApiCall(body, 'Save Email Gateway Credentials');
  logSaveSuccess('Email gateway credentials', form.gateway_name ?? 'MailerSend', {
    'Gateway Name': form.gateway_name ?? 'MailerSend',
    'From Email': form.from_email,
    'Is Active': form.is_active
  });
  return response;
}

