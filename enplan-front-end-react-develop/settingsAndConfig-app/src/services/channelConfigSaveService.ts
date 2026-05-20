import { quoteString } from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess,
  logOperationStart,
  logCsvData,
  logOperationEnd,
} from './serviceUtils';
import { finalizeCsvAndLog, addIdColumn, pushOptionalQuoted, addIsActiveColumn, addTimestamps } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd';

export interface ChannelConfigFormData {
  id?: number | string;
  provider: string;
  webhook_url?: string;
  workspace_name?: string;
  oauth_token?: string;
  channel_id?: string;
  channel_name?: string;
  tenant_id?: string;
  client_id?: string;
  client_secret?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for Channel config save/update
 */
export function buildChannelConfigCsv(
  form: ChannelConfigFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  addIdColumn(columns, op, form.id);

  // Provider (required)
  columns.push({ name: 'provider', include: true, value: quoteString(form.provider || '') });

  // Optional fields
  pushOptionalQuoted(columns, 'webhook_url', form.webhook_url);
  pushOptionalQuoted(columns, 'tenant_id', form.tenant_id);
  pushOptionalQuoted(columns, 'client_id', form.client_id);
  pushOptionalQuoted(columns, 'client_secret', form.client_secret);
  pushOptionalQuoted(columns, 'channel_name', form.channel_name);
  pushOptionalQuoted(columns, 'channel_id', form.channel_id);
  pushOptionalQuoted(columns, 'workspace_name', form.workspace_name);
  pushOptionalQuoted(columns, 'oauth_token', form.oauth_token);

  // is_active
  addIsActiveColumn(columns, form.is_active, true, op);

  // timestamps
  addTimestamps(columns, op);

  return finalizeCsvAndLog('BUILD CHANNEL CONFIG CSV', columns, {
    'Operation': op,
    'Provider': form.provider
  }, 24);
}

/**
 * Save or update Channel configuration using DotNet API (CSV format)
 */
export async function saveChannelConfig(form: ChannelConfigFormData, op: OperationType = 'n') {
  const { headers, row } = buildChannelConfigCsv(form, op);
  const body = createSaveApiBody(headers, row, 'channel_integration_config', 'id');
  const response = await makeSaveApiCall(body, 'Save Channel Configuration');
  logSaveSuccess('Channel configuration', form.provider || 'new', {
    'Provider': form.provider,
  });
  return response;
}

/**
 * Toggle is_active for a channel provider using the save API
 */
export async function toggleChannelProviderEnable(providerId: string, isEnabled: boolean) {
  logOperationStart('TOGGLE CHANNEL PROVIDER ENABLE', {
    'Provider ID': providerId,
    'New is_active': isEnabled,
  });

  const headers = '_ops|id|is_active';
  const row = `u|${providerId}|${isEnabled ? 'true' : 'false'}`;

  logCsvData(headers, row);
  logOperationEnd(31);

  const body = createSaveApiBody(headers, row, 'channel_integration_config', 'id');
  const response = await makeSaveApiCall(body, 'Toggle Channel Provider Enable');

  logSaveSuccess('Channel provider toggle', providerId, {
    'Provider ID': providerId,
    'Is Active': isEnabled,
  });

  return response;
}
