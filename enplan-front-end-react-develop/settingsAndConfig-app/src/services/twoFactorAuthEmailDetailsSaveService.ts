import {
  quoteString,
} from '../utils/saveServiceUtils';
import { createSaveApiBody, makeSaveApiCall, logSaveSuccess, buildInitialCsvColumns } from './serviceUtils';
import { finalizeCsvAndLog } from './saveCsvHelpers';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface TwoFactorAuthEmailDetailsFormData {
  config_id?: number;
  email_subject: string;
  email_body: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for two factor auth email details save/update
 */
export function buildTwoFactorAuthEmailDetailsCsv(
  form: TwoFactorAuthEmailDetailsFormData,
  op: OperationType = 'n'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = buildInitialCsvColumns(op, form.config_id?.toString());


  // Email subject (required) - always include
  columns.push({ 
    name: 'email_subject', 
    include: true, 
    value: form.email_subject ? quoteString(form.email_subject) : quoteString('') 
  });

  // Email body (required) - always include
  columns.push({ 
    name: 'email_body', 
    include: true, 
    value: form.email_body ? quoteString(form.email_body) : quoteString('') 
  });

  // Note: Timestamp fields (created_at, updated_at) are not included
  // as they are handled by the database/API automatically

  // Finalize CSV and perform logging using shared helper
  return finalizeCsvAndLog('BUILD TWO FACTOR AUTH EMAIL DETAILS CSV', columns, {
    Operation: op,
    'Column count': columns.length,
    'Email Subject': form.email_subject?.substring(0, 50) || 'N/A',
  }, 24);
}

/**
 * Save or update two factor auth email details
 */
export async function saveTwoFactorAuthEmailDetails(
  form: TwoFactorAuthEmailDetailsFormData,
  op: OperationType = 'n'
) {
  const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, op);
  // Use table name: two_factor_auth_email_details
  const body = createSaveApiBody(headers, row, 'two_factor_auth_email_details', 'config_id');
  const response = await makeSaveApiCall(body, 'Save Two Factor Auth Email Details');
  logSaveSuccess('Two factor auth email details', 'new', {
    'Email Subject': form.email_subject?.substring(0, 50) || 'N/A'
  });
  return response;
}

