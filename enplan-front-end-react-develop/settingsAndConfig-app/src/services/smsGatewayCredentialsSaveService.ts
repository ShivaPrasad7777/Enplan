import { quoteString } from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess
} from './serviceUtils';
import { finalizeCsvAndLog, addIdColumn, addIsActiveColumn, addTimestamps } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface SmsGatewayCredentialsFormData {
  gateway_name: string; // 'Twilio' or 'Nexmo (Vonage API)'
  account_sid?: string; // For Twilio
  auth_token?: string; // For Twilio
  phone_number?: string; // For Twilio
  api_key?: string; // For Nexmo
  api_secret?: string; // For Nexmo
  brand_name?: string; // For Nexmo
  sender_id?: string; // Optional
  is_active?: boolean; // Allow toggling enable/disable
  id?: number; // For updates/deletes
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for SMS gateway credentials save/update
 */
export function buildSmsGatewayCredentialsCsv(
  form: SmsGatewayCredentialsFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // ID handling
  addIdColumn(columns, op, form.id);

  // Gateway name
  columns.push({ name: 'gateway_name', include: true, value: quoteString(form.gateway_name || '') });

  // Normalized checks
  const gatewayNameLower = (form.gateway_name || '').toLowerCase();

  // Twilio-specific fields
  if (gatewayNameLower.includes('twilio')) {
    // Include Twilio fields even if empty string so save API receives explicit values
    columns.push({ name: 'account_sid', include: true, value: quoteString(form.account_sid ?? '') });
    columns.push({ name: 'auth_token', include: true, value: quoteString(form.auth_token ?? '') });
    columns.push({ name: 'phone_number', include: true, value: quoteString(form.phone_number ?? '') });
  }

  // Nexmo/Vonage-specific fields
  if (gatewayNameLower.includes('nexmo') || gatewayNameLower.includes('vonage')) {
    columns.push({ name: 'api_key', include: true, value: quoteString(form.api_key ?? '') });
    columns.push({ name: 'api_secret', include: true, value: quoteString(form.api_secret ?? '') });
    columns.push({ name: 'brand_name', include: true, value: quoteString(form.brand_name ?? '') });
  }

  // Clear opposite provider fields on update
  if (op === 'u' && gatewayNameLower.includes('twilio')) {
    columns.push({ name: 'api_key', include: true, value: 'NULL' });
    columns.push({ name: 'api_secret', include: true, value: 'NULL' });
    columns.push({ name: 'brand_name', include: true, value: 'NULL' });
  }
  if (op === 'u' && (gatewayNameLower.includes('nexmo') || gatewayNameLower.includes('vonage'))) {
    columns.push({ name: 'account_sid', include: true, value: 'NULL' });
    columns.push({ name: 'auth_token', include: true, value: 'NULL' });
    columns.push({ name: 'phone_number', include: true, value: 'NULL' });
  }

  // Optional sender_id
  if (form.sender_id) {
    columns.push({ name: 'sender_id', include: true, value: quoteString(form.sender_id) });
  }

  // is_active
  addIsActiveColumn(columns, form.is_active, true, op);

  // timestamps
  addTimestamps(columns, op);

  return finalizeCsvAndLog('BUILD SMS GATEWAY CREDENTIALS CSV', columns, {
    'Operation': op,
    'Column count': columns.length,
    'Gateway Name': form.gateway_name
  }, 24);
}

/**
 * Save SMS gateway credentials (create or update)
 */
export async function saveSmsGatewayCredentials(
  form: SmsGatewayCredentialsFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildSmsGatewayCredentialsCsv(form, op);
  // Use table name: sms_gateway_credentials
  const body = createSaveApiBody(headers, row, 'sms_gateway_credentials', 'id');
  const response = await makeSaveApiCall(body, 'Save SMS Gateway Credentials');
  logSaveSuccess('SMS gateway credentials', form.gateway_name || 'new', {
    'Gateway': form.gateway_name
  });
  return response;
}

