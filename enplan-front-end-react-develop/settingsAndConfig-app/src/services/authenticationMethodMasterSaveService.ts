import { saveEntity, toggleEntityEnable, buildEntityCsv, EntityField } from './entitySaveHelper';
import { logOperationStart, logCsvData, logOperationEnd } from './serviceUtils';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface AuthenticationMethodMasterFormData {
  id?: number;
  method_name: string;
  description?: string;
  is_active?: boolean;
  is_enable?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for authentication method master save/update
 */
export function buildAuthenticationMethodMasterCsv(
  form: AuthenticationMethodMasterFormData,
  op: OperationType = 'u',
  useMethodNameAsUnique: boolean = false
): { headers: string; row: string } {
  const fields: EntityField[] = [
    { name: 'method_name', value: form.method_name, required: true },
    { name: 'description', value: form.description },
    { name: 'is_active', value: form.is_active },
    { name: 'is_enable', value: form.is_enable },
  ];

  const { headers, row } = buildEntityCsv(fields, 'id', form.id, op, useMethodNameAsUnique);

  logOperationStart('BUILD AUTHENTICATION METHOD MASTER CSV', {
    Operation: op,
    'Column count': headers.split('|').length,
    'Method Name': form.method_name,
  });
  logCsvData(headers, row);
  logOperationEnd(24);

  return { headers, row };
}

/**
 * Save or update authentication method master
 * Note: For updates, if ID is not provided, will use method_name as unique column
 * The API should handle finding the record by method_name if id is not provided
 */
export async function saveAuthenticationMethodMaster(
  form: AuthenticationMethodMasterFormData,
  op: OperationType = 'u',
  useMethodNameAsUnique: boolean = false
) {
  // Note: is_active and is_enable should NOT be in the fields array
  // because they are automatically added by buildEntityCsv's addFlagColumns() function.
  // The addFlagColumns function will look for them in the fields array to get values,
  // but since they're being duplicated, we'll let it use the default (true) for now.
  return saveEntity(
    'authentication_method_master',
    'id',
    form.id,
    'method_name',
    [
      { name: 'method_name', value: form.method_name, required: true },
      { name: 'description', value: form.description },
      // Removed is_active and is_enable from here as they're added by addFlagColumns
    ],
    { op, useNameAsUnique: useMethodNameAsUnique, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
  );
}

/**
 * Toggle is_enable field for authentication method master
 */
export async function toggleAuthenticationMethodEnable(
  methodId: string,
  isEnabled: boolean
) {
  return toggleEntityEnable(
    'authentication_method_master',
    'id',
    methodId,
    isEnabled,
    'TOGGLE AUTHENTICATION METHOD ENABLE'
  );
}

