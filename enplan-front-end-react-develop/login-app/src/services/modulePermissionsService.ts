import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';
import { getDataApiUrl, extractRecordsFromRoot, resolveString, resolveBool, resolveJsonField, safeSetSessionItem } from './apiResponseUtils';

export interface ModulePermissionDto {
  id: number;
  module: string;
  // `jsonb` columns from the DB — keep as unknown so callers can handle shape
  submodules?: unknown;
  permission_names?: unknown;
  module_description?: string | null;
  toggle_switch: boolean;
}

export async function fetchActiveModulePermissions(): Promise<ModulePermissionDto[]> {
  try {
    const cols = [
      { dboName: 'module_permissions', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
      { dboName: 'module_permissions', columnName: 'module', dataType: 'string', aliasName: 'module', output: true },
      { dboName: 'module_permissions', columnName: 'submodules', dataType: 'jsonb', aliasName: 'submodules', output: true },
      { dboName: 'module_permissions', columnName: 'permission_names', dataType: 'jsonb', aliasName: 'permission_names', output: true },
      { dboName: 'module_permissions', columnName: 'module_description', dataType: 'string', aliasName: 'module_description', output: true },
      { dboName: 'module_permissions', columnName: 'toggle_switch', dataType: 'boolean', aliasName: 'toggle_switch', output: true }
    ];

    const filters = {
      conditionOperator: 0,
      filters: [
        { propertyName: 'toggle_switch', value: true }
      ]
    };

    const orderBy = [{ columnName: 'id', sortType: 0 }];
    const queryConfig = createSqlQueryConfig('module_permissions', 'module_permissions', cols, filters, orderBy);
    const payload = createApiPayload([queryConfig]);
    const API_URL = getDataApiUrl();

    console.log('fetchActiveModulePermissions: API_URL=', API_URL);
    console.log('fetchActiveModulePermissions: payload=', payload);
    const resp = await axios.post(API_URL, payload);
    const root = resp?.data;
    console.log('fetchActiveModulePermissions: response=', root);

    const records = extractRecordsFromRoot(root, 'module_permissions', cols);
    console.log('fetchActiveModulePermissions: records=', records);

    if (!records || records.length === 0) return [];

    const result: ModulePermissionDto[] = records.map((r: any) => ({
      id: Number(r.id ?? r.Id ?? 0),
      module: resolveString(r, 'module', 'Module') || '',
      submodules: resolveJsonField(r, 'submodules'),
      permission_names: resolveJsonField(r, 'permission_names'),
      module_description: resolveString(r, 'module_description', 'moduleDescription') || null,
      toggle_switch: resolveBool(r, 'toggle_switch')
    })).filter(p => p.toggle_switch === true);

    console.log('fetchActiveModulePermissions: final resolved result=', result);

    console.debug('fetchActiveModulePermissions: mapped result=', result);
    safeSetSessionItem('modulePermissions', result.map(r => r.module).filter(m => !!m));
    console.debug('fetchActiveModulePermissions: saved to sessionStorage (modulePermissions) items=', result.length);

    return result;
  } catch (err) {
    console.error('Failed to fetch module permissions', err);
    return [];
  }
}

export default { fetchActiveModulePermissions };
