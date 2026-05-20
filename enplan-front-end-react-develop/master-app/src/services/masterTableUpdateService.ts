import { saveDataApiCall, formatTimestamp } from 'commonApp/apiUtils';

export interface ColumnUpdate {
  id?: string; // mastertable_columns.id - optional (undefined => insert)
  mastertableId?: string; // FK for inserts
  columnName: string;
  dataType: string;
  isNullable: boolean;
  isPrimaryKey: boolean;
  isUniqueColumn: boolean;
  enablePermissionFilter: boolean;
  transformExpression?: string | null;
  sourceColumn?: string | null;
  columnMappingType?: string | null;
  _op?: string; // optional operation: 'd' for delete
}

export interface MasterUpdatePayload {
  masterTableId?: string; // existing master id for updates
  tableName: string;
  groupName: string;
  isDependentMaster: boolean;
  enableBuddy: boolean;
  importSqlQuery?: string | null;
  updatedBy?: string | null;
  updatedDate?: string | null; // ISO string or database compatible
  columns: ColumnUpdate[];
}

/**
 * Build SQL statements for updating mastertables and mastertable_columns.
 * Uses the Data Execute API via makeDataApiCall with createSqlQueryConfig/createApiPayload.
 *
 * Note: This service constructs parameterized SQL by embedding escaped values.
 * If server supports true parameterization, adapt accordingly.
 */
export async function saveMasterAndColumns(payload: MasterUpdatePayload) {
  // small helpers to keep logic flat and readable
  const quoteString = (v?: string | null) => {
    if (v === undefined || v === null) return 'NULL';
    return `'${String(v).replace(/'/g, "''")}'`;
  };

  const boolToStr = (v?: boolean) => (v ? 'true' : 'false');

  const buildMasterCsv = (p: MasterUpdatePayload): string[] | null => {
    // Accept both `masterTableId` and legacy/response `id` as the identifier for updates
    const masterId = (p as any).masterTableId ?? (p as any).id ?? null;
    if (!masterId) return null;
    const header = '_ops|id|tablename|groupname|isdependentmaster|enablebuddy|importsqlquery|updatedby|updateddate';
    const idVal = quoteString(masterId);
    const tableNameVal = quoteString(p.tableName);
    const groupVal = quoteString(p.groupName);
    const isDependentVal = boolToStr(p.isDependentMaster);
    const enableBuddyVal = boolToStr(p.enableBuddy);
    const importSqlVal = p.importSqlQuery ? quoteString(p.importSqlQuery) : 'NULL';
    const updatedByVal = p.updatedBy ? quoteString(p.updatedBy) : 'NULL';
    const updatedDateVal = p.updatedDate ? formatTimestamp(p.updatedDate) : formatTimestamp();

    const row = `u|${idVal}|${tableNameVal}|${groupVal}|${isDependentVal}|${enableBuddyVal}|${importSqlVal}|${updatedByVal}|${updatedDateVal}`;
    return [header, row];
  };

  const buildColumnsCsv = (p: MasterUpdatePayload): string[] | null => {
    // Accept payloads that use `columns` or `columnMappings` (API responses use columnMappings)
    const cols: ColumnUpdate[] = (p as any).columns ?? (p as any).columnMappings ?? [];
    if (!cols || cols.length === 0) return null;
    const header = '_ops|id|mastertableid|columnname|datatype|isnullable|isprimarykey|isuniquecolumn|enablepermissionfilter|transformexpression|sourcecolumn|columnmappingtype';
    const rows = cols.map((col) => {
      // explicit delete op support: caller may add `_op: 'd'` for delete rows
      const isDelete = (col as any)._op === 'd';
      let op: string;
      if (isDelete) {
        op = 'd';
      } else if (col.id) {
        op = 'u';
      } else {
        op = 'n';
      }

      let idVal: string;
      if (col.id) {
        idVal = quoteString(col.id);
      } else if (isDelete) {
        idVal = 'NULL';
      } else {
        idVal = "''";
      }
      // For deletes we only need the id; set other values to safe defaults
      if (isDelete) {
        // keep column count consistent with header
        return `d|${idVal}|''|''|''|false|false|false|false|NULL|NULL|NULL`;
      }

      // Accept both `mastertableId` and `masterTableId` on the column, and fall back to payload id
      const masterIdVal = quoteString((col as any).mastertableId ?? (col as any).masterTableId ?? (p as any).masterTableId ?? (p as any).id ?? '');
      const columnNameVal = quoteString(col.columnName);
      const dataTypeVal = quoteString(col.dataType ?? '');
      const isNullableVal = boolToStr(col.isNullable);
      const isPrimaryKeyVal = boolToStr(col.isPrimaryKey);
      const isUniqueVal = boolToStr(col.isUniqueColumn);
      const permVal = boolToStr(col.enablePermissionFilter);
      const transformVal = col.transformExpression != null ? quoteString(col.transformExpression) : 'NULL';
      const sourceColVal = col.sourceColumn != null ? quoteString(col.sourceColumn) : 'NULL';
      // Accept either `columnMappingType` (standard) or legacy/alternate field names
      const mappingRaw = (col as any).columnMappingType ?? (col as any).columnMapping ?? (col as any).dataIngestionMethod ?? null;
      const mappingTypeVal = mappingRaw != null ? quoteString(mappingRaw) : 'NULL';

      return `${op}|${idVal}|${masterIdVal}|${columnNameVal}|${dataTypeVal}|${isNullableVal}|${isPrimaryKeyVal}|${isUniqueVal}|${permVal}|${transformVal}|${sourceColVal}|${mappingTypeVal}`;
    });

    return [header, ...rows];
  };

  try {
    const masterCsv = buildMasterCsv(payload);
    if (masterCsv) {
      await saveDataApiCall({ tableName: 'mastertables', csvData: masterCsv, hasHeaders: true, uniqueColumn: 'id' });
    }

    const colsCsv = buildColumnsCsv(payload);
    if (colsCsv) {
      await saveDataApiCall({ tableName: 'mastertable_columns', csvData: colsCsv, hasHeaders: true, uniqueColumn: 'id' });
    }

    return { success: true, message: 'Saved master and column data' };
  } catch (err: any) {
    return { success: false, message: err?.message ?? 'Failed to save master and columns', error: err };
  }
}

export default { saveMasterAndColumns };
