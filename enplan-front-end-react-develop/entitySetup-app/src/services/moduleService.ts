import axios from 'axios';
import { makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';
import { sanitizeModuleName, sanitizeModuleDescription } from 'commonApp/stringUtils';

// Module DTO interface matching module_permissions
export interface ModuleDto {
  Id: number;
  Module: string;
  Submodules?: unknown;
  PermissionNames?: unknown;
  ModuleDescription?: string;
  ToggleSwitch: boolean;
}

// Module Model interface adapted for UI
export interface ModuleModel {
  id: string;
  name: string;
  description: string;
  isEnabled: boolean;
  isConfigured: boolean;
  entityId?: string;
}

const moduleColumns = [
  { dboName: 'module_permissions', columnName: 'id', dataType: 'SERIAL', aliasName: 'Id', output: true },
  { dboName: 'module_permissions', columnName: 'module', dataType: 'VARCHAR', aliasName: 'Module', output: true },
  { dboName: 'module_permissions', columnName: 'submodules', dataType: 'JSON', aliasName: 'Submodules', output: true },
  { dboName: 'module_permissions', columnName: 'permission_names', dataType: 'JSON', aliasName: 'PermissionNames', output: true },
  { dboName: 'module_permissions', columnName: 'module_description', dataType: 'TEXT', aliasName: 'ModuleDescription', output: true },
  { dboName: 'module_permissions', columnName: 'toggle_switch', dataType: 'BOOLEAN', aliasName: 'ToggleSwitch', output: true }
];

function mapDtoToModel(dto: ModuleDto): ModuleModel {
  return {
    id: String(dto.Id ?? ''),
    name: sanitizeModuleName(String(dto.Module ?? '')),
    description: sanitizeModuleDescription(String(dto.ModuleDescription ?? '')),
    isEnabled: Boolean(dto.ToggleSwitch),
    isConfigured: false,
    entityId: undefined,
  };
}

export async function fetchModulesFromApi(): Promise<ModuleModel[]> {
  try {
    const queryConfig = createSqlQueryConfig(
      'module_permissions',
      'module_permissions',
      moduleColumns,
      undefined,
      [{ columnName: 'module', sortType: 1 }]
    );

    const payload = createApiPayload([queryConfig]);
    const csvData = await makeDataApiCall<string>(payload);

    if (Array.isArray(csvData) && csvData.length > 1) {
      const headerMapping = {
        Id: 'Id',
        Module: 'Module',
        Submodules: 'Submodules',
        PermissionNames: 'PermissionNames',
        ModuleDescription: 'ModuleDescription',
        ToggleSwitch: 'ToggleSwitch'
      };

      const dtos = parseCsvToDtos(csvData, headerMapping, (rowData) => ({
        Id: parseInt(String(rowData.Id ?? '0'), 10),
        Module: String(rowData.Module ?? ''),
        Submodules: rowData.Submodules,
        PermissionNames: rowData.PermissionNames,
        ModuleDescription: String(rowData.ModuleDescription ?? ''),
        ToggleSwitch: String(rowData.ToggleSwitch ?? 'false').toLowerCase() === 'true'
      }));

      return dtos.map(mapDtoToModel);
    }

    return [];
  } catch (error: any) {
    console.error('fetchModulesFromApi: API call failed:', error);
    return [];
  }
}

function csvEscape(value: string): string {
  if (value == null) return '';
  const v = String(value);
  if (v.includes(',') || v.includes('"') || v.includes('\n')) {
    return '"' + v.replace(/"/g, '""') + '"';
  }
  return v;
}

export async function saveModuleConfiguration(moduleId: string, isEnabled: boolean, entityId?: string): Promise<any> {
  try {
    // Build partial-update style CSV using id as unique key (primary key)
    const formatBoolean = (b?: boolean) => (b ? 'true' : 'false');

    const headers = '_ops|id|toggle_switch';
    // id should be unquoted (numeric or varchar primary key)
    const row = `u|${moduleId}|${formatBoolean(isEnabled)}`;

    const body = {
      tableName: 'module_permissions',
      csvData: [headers, row],
      hasHeaders: true,
      uniqueColumn: 'id',
    };

    console.log('saveModuleConfiguration: Saving module payload:', { moduleId, isEnabled, entityId, headers, row });

    const API_PATH = '/api/v1/data/Data/SaveData';
    const SAVE_ENDPOINT = `${process.env.REACT_APP_DATA_API_URL ?? ''}${API_PATH}`;
    const response = await axios.post(SAVE_ENDPOINT, body);
    const responseData = response.data;

    if (responseData.status === 'Error') {
      throw new Error(responseData.message || 'Failed to save module configuration');
    }

    return responseData;
  } catch (error: any) {
    console.error('saveModuleConfiguration: API call failed:', error);
    throw error;
  }
}

export async function updateModulesConfiguration(modules: ModuleModel[], entityId?: string): Promise<any> {
  try {
    // Use same partial-update CSV format for batch updates by id
    const formatBoolean = (b?: boolean) => (b ? 'true' : 'false');

    const headers = '_ops|id|toggle_switch';
    const rows = modules.map(m => `u|${m.id}|${formatBoolean(m.isEnabled)}`);

    const body = {
      tableName: 'module_permissions',
      csvData: [headers, ...rows],
      hasHeaders: true,
      uniqueColumn: 'id',
    };

    console.log('updateModulesConfiguration: Updating modules payload:', { moduleCount: modules.length, entityId, headers, rows });

    const API_PATH = '/api/v1/data/Data/SaveData';
    const SAVE_ENDPOINT = `${process.env.REACT_APP_DATA_API_URL ?? ''}${API_PATH}`;
    const response = await axios.post(SAVE_ENDPOINT, body);
    const responseData = response.data;

    if (responseData.status === 'Error') {
      throw new Error(responseData.message || 'Failed to update modules configuration');
    }

    return responseData;
  } catch (error: any) {
    console.error('updateModulesConfiguration: API call failed:', error);
    throw error;
  }
}
