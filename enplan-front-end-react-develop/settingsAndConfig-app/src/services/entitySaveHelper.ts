import { quoteString } from '../utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logOperationStart,
  logCsvData,
  logOperationEnd,
  logSaveSuccess,
} from './serviceUtils';

export type OperationType = 'n' | 'u' | 'd';

export interface EntityField {
  name: string;
  value?: any;
  required?: boolean;
}

/**
 * Generic builder for simple entity CSV rows where columns follow the pattern:
 * _ops|<idColumn?>|<fields...>|is_active|is_enable
 * The caller provides the list of fields (excluding id, is_active, is_enable)
 */
export function buildEntityCsv(
  fields: EntityField[],
  idColumnName: string,
  idValue: any,
  op: OperationType = 'u',
  useNameAsUnique: boolean = false
): { headers: string; row: string } {
  type Col = { name: string; include: boolean; value: string };

  const columns: Col[] = [];

  const addOpColumn = () => columns.push({ name: '_ops', include: true, value: op });
  const addIdColumn = () => {
    if (op === 'u' || op === 'd') {
      if (idValue !== undefined && idValue !== null && idValue !== '') {
        columns.push({ name: idColumnName, include: true, value: idValue.toString() });
      } else if (!useNameAsUnique) {
        throw new Error(`${idColumnName} is required for update/delete operations unless using name as unique column`);
      }
    } else {
      columns.push({ name: idColumnName, include: true, value: '' });
    }
  };

  const addFieldColumn = (f: EntityField) => {
    if (f.value !== undefined && f.value !== null) {
      const v = typeof f.value === 'string' ? quoteString(f.value) : String(f.value);
      columns.push({ name: f.name, include: true, value: v });
    } else if (f.required) {
      throw new Error(`${f.name} is required`);
    }
  };

  const addFlagColumns = () => {
    const activeField = fields.find(f => f.name === 'is_active');
    const isActive = activeField ? (activeField.value ?? true) : true;
    columns.push({ name: 'is_active', include: true, value: isActive ? 'true' : 'false' });

    const enableField = fields.find(f => f.name === 'is_enable');
    const isEnable = enableField ? (enableField.value ?? true) : true;
    columns.push({ name: 'is_enable', include: true, value: isEnable ? 'true' : 'false' });
  };

  addOpColumn();
  addIdColumn();

  // Add all fields except is_active and is_enable (they're handled by addFlagColumns)
  for (const f of fields) {
    if (f.name !== 'is_active' && f.name !== 'is_enable') {
      addFieldColumn(f);
    }
  }

  addFlagColumns();

  const used = columns.filter(c => c.include);
  const headers = used.map(c => c.name).join('|');
  const row = used.map(c => c.value).join('|');

  return { headers, row };
}

export interface SaveEntityOptions {
  op?: OperationType;
  useNameAsUnique?: boolean;
  logBuildTitle?: string;
}

export async function saveEntity(
  entityName: string,
  idColumnName: string,
  idValue: any,
  displayName: string,
  fields: EntityField[],
  options: SaveEntityOptions = {}
) {
  const { op = 'u', useNameAsUnique = false, logBuildTitle } = options;

  const { headers, row } = buildEntityCsv(fields, idColumnName, idValue, op, useNameAsUnique);

  logOperationStart(logBuildTitle ?? `BUILD ${entityName.toUpperCase()} CSV`, {
    Operation: op,
    'Column count': headers.split('|').length,
    [displayName]: fields.find(f => f.name === displayName)?.value,
  });
  logCsvData(headers, row);
  logOperationEnd(24);

  const uniqueColumn = (useNameAsUnique || (!idValue && op === 'u')) ? displayName : idColumnName;
  const body = createSaveApiBody(headers, row, entityName, uniqueColumn);
  const response = await makeSaveApiCall(body, `Save ${entityName}`);

  logSaveSuccess(entityName, fields.find(f => f.name === displayName)?.value || 'new', {
    [displayName]: fields.find(f => f.name === displayName)?.value,
    IsActive: fields.find(f => f.name === 'is_active')?.value,
    IsEnable: fields.find(f => f.name === 'is_enable')?.value,
  });

  return response;
}

export async function toggleEntityEnable(
  entityName: string,
  idColumnName: string,
  idValue: string,
  isEnabled: boolean,
  logTitle?: string
) {
  logOperationStart(logTitle ?? `TOGGLE ${entityName.toUpperCase()} ENABLE`, {
    [idColumnName]: idValue,
    'New is_enable': isEnabled,
  });

  const headers = `_ops|${idColumnName}|is_enable`;
  const row = `u|${idValue}|${isEnabled ? 'true' : 'false'}`;

  logCsvData(headers, row);
  logOperationEnd(31);

  const body = createSaveApiBody(headers, row, entityName, idColumnName);
  const response = await makeSaveApiCall(body, `Toggle ${entityName} Enable`);

  logSaveSuccess(`${entityName} toggle`, idValue, {
    [idColumnName]: idValue,
    'Is Enable': isEnabled,
  });

  return response;
}
