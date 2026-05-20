import {
  quoteString,
} from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logOperationStart,
  logCsvData,
  logOperationEnd,
  logSaveSuccess
} from './serviceUtils';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface TwoFactorAuthConfigFormData {
  authentication_method: string; // 'SMS', 'Email', 'Authenticator App'
  retry_limit?: string | number; // Retry limit for OTP attempts
  otp_expiry_time?: string | number; // OTP expiry time (optional - in seconds or minutes)
  id?: number; // For updates/deletes
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for two factor auth config save/update
 */
export function buildTwoFactorAuthConfigCsv(
  form: TwoFactorAuthConfigFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const addColumn = (name: string, value: string, include: boolean = true) => {
    columns.push({ name, include, value });
  };

  const parseOptionalIntegerOrNull = (value: string | number | undefined | null): string => {
    if (value === undefined || value === null || value === '') return 'NULL';
    const parsed =
      typeof value === 'string'
        ? parseInt(value, 10)
        : Math.floor(Number(value));
    return !isNaN(parsed) ? String(parsed) : 'NULL';
  };

  const parseOptionalIntegerOrDefault = (
    value: string | number | undefined | null,
    defaultValue: number
  ): string => {
    if (value === undefined || value === null || value === '') return String(defaultValue);
    const parsed =
      typeof value === 'string'
        ? parseInt(value, 10)
        : Math.floor(Number(value));
    return !isNaN(parsed) ? String(parsed) : String(defaultValue);
  };

  // Build initial columns with operation and ID
  // Note: This table uses 'id' instead of 'config_id'
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // Add ID column based on operation
  // Note: For new records, we still include id column but with empty value
  // The API will handle auto-increment
  if (op === 'u' || op === 'd') {
    if (!form.id) {
      throw new Error('id is required for update/delete operations');
    }
    addColumn('id', form.id.toString());
  } else {
    // For new records, keep empty string (API handles auto-increment)
    addColumn('id', '');
  }

  // Authentication method (required) - always include
  addColumn(
    'authentication_method',
    form.authentication_method ? quoteString(form.authentication_method) : 'NULL'
  );

  // Retry limit (integer) - always include, use NULL if not provided
  addColumn('retry_limit', parseOptionalIntegerOrNull(form.retry_limit));

  // OTP expiry time (integer) - always include, use 0 as default if not provided
  addColumn('otp_expiry_time', parseOptionalIntegerOrDefault(form.otp_expiry_time, 0));

  // Note: Timestamp columns (created_at, updated_at) are not included
  // as they are not part of the table schema based on the SQL query provided

  const headers = columns.filter(c => c.include).map(c => c.name).join('|');
  const row = columns.filter(c => c.include).map(c => c.value).join('|');

  logOperationStart('BUILD TWO FACTOR AUTH CONFIG CSV', {
    'Operation': op,
    'Column count': columns.length,
    'Authentication Method': form.authentication_method
  });
  logCsvData(headers, row);
  logOperationEnd(24);

  return { headers, row };
}

/**
 * Save two factor auth config (create or update)
 */
export async function saveTwoFactorAuthConfig(
  form: TwoFactorAuthConfigFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildTwoFactorAuthConfigCsv(form, op);
  // Use table name: two_factor_auth_config
  const body = createSaveApiBody(headers, row, 'two_factor_auth_config', 'id');
  const response = await makeSaveApiCall(body, 'Save Two Factor Auth Config');
  logSaveSuccess('Two factor auth config', form.authentication_method || 'new', {
    'Authentication Method': form.authentication_method,
    'Retry Limit': form.retry_limit
  });
  return response;
}

