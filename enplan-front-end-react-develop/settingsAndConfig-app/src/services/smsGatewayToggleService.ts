import { saveSmsGatewayCredentials } from './smsGatewayCredentialsSaveService';
import { fetchSmsGatewayCredentialsFromApi } from './smsGatewayCredentialsFetchService';

/**
 * Toggle the is_active flag for an SMS gateway credential.
 * This performs a minimal update: set is_active and id on the row.
 */
export async function toggleSmsGatewayEnable(id: string | number, isActive: boolean) {
  if (!id) throw new Error('Invalid id for toggleSmsGatewayEnable');

  const buildBasePayload = (identifier: string | number, active: boolean) => ({ id: identifier, is_active: active });

  const preserveProviderFields = (record: any, payload: any) => {
    if (!record?.gateway_name) return payload;
    payload.gateway_name = record.gateway_name;
    const gatewayLower = String(record.gateway_name).toLowerCase();

    const assignIfPresent = (key: string) => {
      if (record[key] != null) payload[key] = record[key];
    };

    if (gatewayLower.includes('twilio')) {
      ['account_sid', 'auth_token', 'phone_number'].forEach(assignIfPresent);
    }

    if (gatewayLower.includes('nexmo') || gatewayLower.includes('vonage')) {
      ['api_key', 'api_secret', 'brand_name'].forEach(assignIfPresent);
    }

    assignIfPresent('sender_id');
    return payload;
  };

  // Fetch existing record to preserve provider-specific fields
  const existing = await fetchSmsGatewayCredentialsFromApi();
  const record = existing.find(r => String(r.id) === String(id));
  let payload: any = buildBasePayload(id, isActive);
  payload = preserveProviderFields(record, payload);

  // Use update operation; let save service handle id formatting
  return saveSmsGatewayCredentials(payload, 'u');
}

export default { toggleSmsGatewayEnable };
