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

export interface AuthenticationConfigurationFormData {
  id?: number;
  AuthenticationType: string;
  Description?: string;
  isConfigure?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for authentication configuration save/update
 */
export function buildAuthenticationConfigurationCsv(
  form: AuthenticationConfigurationFormData,
  op: OperationType = 'u'
): { headers: string; row: string } {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // Add ID column - required for update operations
  if (op === 'u' || op === 'd') {
    if (form.id) {
      columns.push({ name: 'id', include: true, value: form.id.toString() });
    } else {
      throw new Error('id is required for update/delete operations');
    }
  } else {
    // For new records, include id column (will be empty, API handles auto-increment)
    columns.push({ name: 'id', include: true, value: '' });
  }

  // AuthenticationType (required)
  if (form.AuthenticationType) {
    columns.push({ name: 'AuthenticationType', include: true, value: quoteString(form.AuthenticationType) });
  }

  // Description (optional)
  if (form.Description) {
    columns.push({ name: 'Description', include: true, value: quoteString(form.Description) });
  }

  // isConfigure (boolean)
  const isConfigure = form.isConfigure ?? false;
  columns.push({ name: 'isConfigure', include: true, value: isConfigure ? 'true' : 'false' });

  // Note: Timestamp fields (created_at, updated_at) are not included
  // as they are handled by the database/API automatically

  const headers = columns.filter(c => c.include).map(c => c.name).join('|');
  const row = columns.filter(c => c.include).map(c => c.value).join('|');

  logOperationStart('BUILD AUTHENTICATION CONFIGURATION CSV', {
    'Operation': op,
    'Column count': columns.length,
    'Authentication Type': form.AuthenticationType
  });
  logCsvData(headers, row);
  logOperationEnd(24);

  return { headers, row };
}

/**
 * Save or update authentication configuration
 */
export async function saveAuthenticationConfiguration(
  form: AuthenticationConfigurationFormData,
  op: OperationType = 'u'
) {
  const { headers, row } = buildAuthenticationConfigurationCsv(form, op);
  // Use table name: authentication_configuration
  // Use 'id' as uniqueColumn
  const body = createSaveApiBody(headers, row, 'authentication_configuration', 'id');
  const response = await makeSaveApiCall(body, 'Save Authentication Configuration');
  logSaveSuccess('Authentication configuration', form.AuthenticationType || 'new', {
    'Authentication Type': form.AuthenticationType,
    'Is Configure': form.isConfigure
  });
  return response;
}

/**
 * Update isConfigure field for authentication configuration by AuthenticationType
 * This is a convenience function to update isConfigure based on AuthenticationType
 */
export async function updateAuthenticationConfigurationIsConfigure(
  authenticationType: string,
  isConfigure: boolean
) {
  logOperationStart('UPDATE AUTHENTICATION CONFIGURATION IS CONFIGURE', {
    'Authentication Type': authenticationType,
    'Is Configure': isConfigure
  });

  // Build headers and row for isConfigure update
  // Note: This assumes we have the ID. In practice, we might need to fetch first to get the ID
  // For now, we'll use AuthenticationType as a way to identify, but the API needs the ID
  // This function should be called after fetching the configuration to get the ID
  
  // For a full update including AuthenticationType for identification:
  const headers = '_ops|AuthenticationType|isConfigure';
  const row = `u|${quoteString(authenticationType)}|${isConfigure ? 'true' : 'false'}`;

  logCsvData(headers, row);
  logOperationEnd(31);

  // Note: This uses AuthenticationType as unique column for the update
  // The API should handle finding the record by AuthenticationType if id is not provided
  const body = createSaveApiBody(headers, row, 'authentication_configuration', 'AuthenticationType');
  const response = await makeSaveApiCall(body, 'Update Authentication Configuration Is Configure');
  
  logSaveSuccess('Authentication configuration isConfigure update', authenticationType, {
    'Authentication Type': authenticationType,
    'Is Configure': isConfigure
  });
  
  return response;
}

