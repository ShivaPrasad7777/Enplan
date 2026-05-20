import { quoteString, quoteJSON, formatTimestamp } from '../utils/saveServiceUtils';
import { createSaveApiBody, makeSaveApiCall, logSaveSuccess } from './serviceUtils';
import { finalizeCsvAndLog } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd';

function buildSystemNotificationCsv(frequency: string, enablePush: boolean, timeOfDelivery: string, daysOfDelivery: string[], op: OperationType = 'n', id?: string) {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // ID handling: include id and set value when provided (for updates)
  columns.push({ name: 'id', include: true, value: id ? quoteString(id) : '' });

  columns.push({ name: 'frequency_option', include: true, value: quoteString(frequency) });
  columns.push({ name: 'enable_push_notification', include: true, value: enablePush ? 'true' : 'false' });
  columns.push({ name: 'time_of_delivery', include: true, value: quoteString(timeOfDelivery) });
  columns.push({ name: 'days_of_delivery', include: true, value: quoteJSON(daysOfDelivery) });

  // is_active - default to true for new records
  const isActive = true;
  columns.push({ name: 'is_active', include: true, value: isActive ? 'true' : 'false' });

  // Add timestamps similar to other services
  if (op === 'n') {
    columns.push({ name: 'created_at', include: true, value: formatTimestamp() });
  }
  if (op === 'u' || op === 'n') {
    columns.push({ name: 'updated_at', include: true, value: formatTimestamp() });
  }

  // Finalize CSV and perform logging using shared helper
  return finalizeCsvAndLog('BUILD SYSTEM NOTIFICATION CSV', columns, {
    Operation: op,
    'Frequency': frequency,
    'Enable Push': enablePush,
  }, 24);
}

export async function saveSystemNotification(
  frequency: string,
  enablePush: boolean,
  timeOfDelivery: string,
  daysOfDelivery: string[],
  id?: string
) {
  const op: OperationType = id ? 'u' : 'n';
  const { headers, row } = buildSystemNotificationCsv(frequency, enablePush, timeOfDelivery, daysOfDelivery, op, id);
  const body = createSaveApiBody(headers, row, 'system_notification_settings', 'id');

  let response;
  try {
    response = await makeSaveApiCall(body, 'Save System Notification');
  } catch (err) {
    console.error('[Save System Notification] API error:', err);
    throw err;
  }
  logSaveSuccess('System notification', frequency || 'new', {
    Frequency: frequency,
    'Enable Push': enablePush,
  });

  return response;
}
