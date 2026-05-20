import { saveEntity, toggleEntityEnable, buildEntityCsv, EntityField } from './entitySaveHelper';
import { logOperationStart, logCsvData, logOperationEnd } from './serviceUtils';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface SsoProviderFormData {
  provider_id?: string; // For updates/deletes
  name: string;
  description?: string;
  is_active?: boolean;
  is_enable?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Build CSV for SSO provider save/update
 */
export function buildSsoProviderCsv(
  form: SsoProviderFormData,
  op: OperationType = 'u',
  useNameAsUnique: boolean = false
): { headers: string; row: string } {
  const fields: EntityField[] = [
    { name: 'name', value: form.name, required: true },
    { name: 'description', value: form.description },
    { name: 'is_active', value: form.is_active },
    { name: 'is_enable', value: form.is_enable },
  ];

  const { headers, row } = buildEntityCsv(fields, 'provider_id', form.provider_id, op, useNameAsUnique);

  logOperationStart('BUILD SSO PROVIDER CSV', {
    Operation: op,
    'Column count': headers.split('|').length,
    'Provider Name': form.name,
  });
  logCsvData(headers, row);
  logOperationEnd(24);

  return { headers, row };
}

/**
 * Save or update SSO provider
 * Note: For updates, if ID is not provided, will use name as unique column
 * The API should handle finding the record by name if provider_id is not provided
 */
export async function saveSsoProvider(
  form: SsoProviderFormData,
  op: OperationType = 'u',
  useNameAsUnique: boolean = false
) {
  return saveEntity(
    'sso_provider',
    'provider_id',
    form.provider_id,
    'name',
    [
      { name: 'name', value: form.name, required: true },
      { name: 'description', value: form.description },
      { name: 'is_active', value: form.is_active },
      { name: 'is_enable', value: form.is_enable },
    ],
    { op, useNameAsUnique: useNameAsUnique, logBuildTitle: 'BUILD SSO PROVIDER CSV' }
  );
}

/**
 * Toggle is_enable field for SSO provider
 */
export async function toggleSsoProviderEnable(
  providerId: string,
  isEnabled: boolean
) {
  return toggleEntityEnable('sso_provider', 'provider_id', providerId, isEnabled, 'TOGGLE SSO PROVIDER ENABLE');
}
