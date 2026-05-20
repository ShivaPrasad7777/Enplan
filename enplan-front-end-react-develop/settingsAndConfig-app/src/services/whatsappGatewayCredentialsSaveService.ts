import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess,
} from './serviceUtils';
import { finalizeCsvAndLog, addIdColumn, pushOptionalQuoted, addIsActiveColumn, addTimestamps } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd';

export interface WhatsappGatewayCredentialsFormData {
  gateway_name: string; // 'Twilio'
  account_sid?: string;
  auth_token?: string;
  phone_number?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
  updated_at?: string;
}

export function buildWhatsappGatewayCredentialsCsv(
  form: WhatsappGatewayCredentialsFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  addIdColumn(columns, op, form.id);

  pushOptionalQuoted(columns, 'gateway_name', form.gateway_name);
  pushOptionalQuoted(columns, 'account_sid', form.account_sid);
  pushOptionalQuoted(columns, 'auth_token', form.auth_token);
  pushOptionalQuoted(columns, 'phone_number', form.phone_number);

  addIsActiveColumn(columns, form.is_active, true, op);

  addTimestamps(columns, op);

  return finalizeCsvAndLog('BUILD WHATSAPP GATEWAY CREDENTIALS CSV', columns, {
    Operation: op,
    'Gateway Name': form.gateway_name,
  }, 24);
}

export async function saveWhatsappGatewayCredentials(
  form: WhatsappGatewayCredentialsFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildWhatsappGatewayCredentialsCsv(form, op);
  console.debug('[whatsappGatewayCredentialsSaveService] save called', { headers, row, op, form });
  const body = createSaveApiBody(headers, row, 'whatsapp_gateway_credentials', 'id');
  const response = await makeSaveApiCall(body, 'Save Whatsapp Gateway Credentials');
  logSaveSuccess('Whatsapp gateway credentials', form.gateway_name || 'new', {
    Gateway: form.gateway_name,
  });
  return response;
}


