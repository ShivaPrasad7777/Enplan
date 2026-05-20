import { makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

export interface MasterColumnDto {
  Id: number;
  MasterTableId?: string;
  ColumnName?: string;
  DataType?: string;
  IsNullable?: boolean;
  IsPrimaryKey?: boolean;
  IsUniqueColumn?: boolean;
  EnablePermissionFilter?: boolean;
  TransformExpression?: string | null;
  SourceColumn?: string | null;
  ColumnMappingType?: string | null;
}

// Columns definition for the API query
const masterColumnQueryColumns = [
  { dboName: 'mastertable_columns', columnName: 'id', dataType: 'SERIAL', aliasName: 'Id', output: true },
  { dboName: 'mastertable_columns', columnName: 'mastertableid', dataType: 'string', aliasName: 'MasterTableId', output: true },
  { dboName: 'mastertable_columns', columnName: 'columnname', dataType: 'string', aliasName: 'ColumnName', output: true },
  { dboName: 'mastertable_columns', columnName: 'datatype', dataType: 'string', aliasName: 'DataType', output: true },
  { dboName: 'mastertable_columns', columnName: 'isnullable', dataType: 'boolean', aliasName: 'IsNullable', output: true },
  { dboName: 'mastertable_columns', columnName: 'isprimarykey', dataType: 'boolean', aliasName: 'IsPrimaryKey', output: true },
  { dboName: 'mastertable_columns', columnName: 'isuniquecolumn', dataType: 'boolean', aliasName: 'IsUniqueColumn', output: true },
  { dboName: 'mastertable_columns', columnName: 'enablepermissionfilter', dataType: 'boolean', aliasName: 'EnablePermissionFilter', output: true },
  { dboName: 'mastertable_columns', columnName: 'transformexpression', dataType: 'string', aliasName: 'TransformExpression', output: true },
  { dboName: 'mastertable_columns', columnName: 'sourcecolumn', dataType: 'string', aliasName: 'SourceColumn', output: true },
  { dboName: 'mastertable_columns', columnName: 'columnmappingtype', dataType: 'string', aliasName: 'ColumnMappingType', output: true }
];

const headerMapping = {
  Id: 'Id',
  MasterTableId: 'MasterTableId',
  ColumnName: 'ColumnName',
  DataType: 'DataType',
  IsNullable: 'IsNullable',
  IsPrimaryKey: 'IsPrimaryKey',
  IsUniqueColumn: 'IsUniqueColumn',
  EnablePermissionFilter: 'EnablePermissionFilter',
  TransformExpression: 'TransformExpression',
  SourceColumn: 'SourceColumn',
  ColumnMappingType: 'ColumnMappingType'
};

function rowToDto(row: any): MasterColumnDto {
  return {
    Id: parseInt(String(row.Id ?? '0'), 10),
    MasterTableId: String(row.MasterTableId ?? row.mastertableid ?? ''),
    ColumnName: String(row.ColumnName ?? row.columnname ?? ''),
    DataType: String(row.DataType ?? row.datatype ?? ''),
    IsNullable: typeof row.IsNullable === 'string' ? row.IsNullable.trim().toLowerCase() === 'true' : Boolean(row.IsNullable),
    IsPrimaryKey: typeof row.IsPrimaryKey === 'string' ? row.IsPrimaryKey.trim().toLowerCase() === 'true' : Boolean(row.IsPrimaryKey),
    IsUniqueColumn: typeof row.IsUniqueColumn === 'string' ? row.IsUniqueColumn.trim().toLowerCase() === 'true' : Boolean(row.IsUniqueColumn),
    EnablePermissionFilter: typeof row.EnablePermissionFilter === 'string' ? row.EnablePermissionFilter.trim().toLowerCase() === 'true' : Boolean(row.EnablePermissionFilter),
    TransformExpression: row.TransformExpression ?? row.transformexpression ?? null,
    SourceColumn: row.SourceColumn ?? row.sourcecolumn ?? null,
    ColumnMappingType: row.ColumnMappingType ?? row.columnmappingtype ?? null
  } as MasterColumnDto;
}

/**
 * Fetch master table columns where enablepermissionfilter = true.
 * NOTE: per requirement this does not filter by mastertableid — it returns all columns
 * that have permission filter enabled and returns only the column names.
 */
export async function fetchColumnsWithPermissionFilter(): Promise<string[]> {
  try {
    const queryConfig = createSqlQueryConfig('mastertable_columns', 'mastertable_columns', masterColumnQueryColumns, { conditionOperator: 0, filters: [{ propertyName: 'enablepermissionfilter', value: true }] }, undefined, 1, 1000);
    const payload = createApiPayload([queryConfig]);
    const csvOrRecords = await makeDataApiCall<any>(payload);

    // If response is CSV array, parse headers and rows
    if (Array.isArray(csvOrRecords) && csvOrRecords.length > 1) {
      const dtos = parseCsvToDtos<MasterColumnDto>(csvOrRecords, headerMapping, rowToDto);
      const names = dtos
        .filter(d => d.EnablePermissionFilter)
        .map(d => d.ColumnName)
        .filter(Boolean);
      // Unique & sorted
      return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
    }

    // Fallback: if records shape returned
    const records = Array.isArray(csvOrRecords) ? csvOrRecords : (csvOrRecords?.records ?? csvOrRecords?.results ?? csvOrRecords?.sqlResults ?? []);
    if (Array.isArray(records) && records.length > 0) {
      const names = records
        .map((r: any) => r.ColumnName ?? r.columnname)
        .filter((n: any) => n !== undefined && n !== null);
      return Array.from(new Set(names)).sort((a: string, b: string) => String(a).localeCompare(String(b)));
    }

    return [];
  } catch (err) {
    console.error('fetchColumnsWithPermissionFilter failed', err);
    return [];
  }
}

export default { fetchColumnsWithPermissionFilter };
