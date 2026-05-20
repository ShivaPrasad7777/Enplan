import {
  quoteString,
} from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess
} from './serviceUtils';
import { addIdColumn, addIsActiveColumn, finalizeCsvAndLog } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface NotificationTypeFormData {
  id?: number;
  notification_type: string;
  description?: string;
  is_active?: boolean;
  is_enable?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for notification type save/update
 */
export function buildNotificationTypeCsv(
  form: NotificationTypeFormData,
  op: OperationType = 'u',
  useNotificationTypeAsUnique: boolean = false
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // ID handling (supports using notification_type as unique key by omitting id when appropriate)
  if (op === 'u' || op === 'd') {
    if (!form.id && !useNotificationTypeAsUnique) {
      throw new Error('id is required for update/delete operations unless using notification_type as unique column');
    }
    // Only add id column if provided or if not using notification_type as unique
    if (form.id || !useNotificationTypeAsUnique) {
      addIdColumn(columns, op, form.id);
    }
  } else {
    addIdColumn(columns, op, form.id);
  }

  // Notification type (required)
  if (form.notification_type) {
    columns.push({ name: 'notification_type', include: true, value: quoteString(form.notification_type) });
  }

  // Description (optional)
  if (form.description) {
    columns.push({ name: 'description', include: true, value: quoteString(form.description) });
  }

  // is_active and is_enable
  addIsActiveColumn(columns, form.is_active, false, op);
  // is_enable historically is separate; preserve original default logic
  const isEnable = form.is_enable ?? false;
  columns.push({ name: 'is_enable', include: true, value: isEnable ? 'true' : 'false' });

  // Finalize using shared helper (no timestamps for this entity per original behavior)
  return finalizeCsvAndLog('BUILD NOTIFICATION TYPE CSV', columns, {
    'Operation': op,
    'Column count': columns.length,
    'Notification Type': form.notification_type
  }, 24);
}

/**
 * Save or update notification type
 * Note: For updates, if ID is not provided, will use notification_type as unique column
 * The API should handle finding the record by notification_type if id is not provided
 */
export async function saveNotificationType(
  form: NotificationTypeFormData,
  op: OperationType = 'u',
  useNotificationTypeAsUnique: boolean = false
) {
  const { headers, row } = buildNotificationTypeCsv(form, op, useNotificationTypeAsUnique);
  // Use table name: notification_type
  // Use notification_type as uniqueColumn if ID is not provided and useNotificationTypeAsUnique is true
  // Otherwise use 'id' as uniqueColumn
  const uniqueColumn = (useNotificationTypeAsUnique || (!form.id && op === 'u')) ? 'notification_type' : 'id';
  const body = createSaveApiBody(headers, row, 'notification_type', uniqueColumn);
  const response = await makeSaveApiCall(body, 'Save Notification Type');
  logSaveSuccess('Notification type', form.notification_type ?? 'new', {
    'Notification Type': form.notification_type,
    'Is Active': form.is_active,
    'Is Enable': form.is_enable
  });
  return response;
}

