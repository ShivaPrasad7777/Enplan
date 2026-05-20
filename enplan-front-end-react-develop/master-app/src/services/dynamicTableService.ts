import axios from 'axios';
import { stripQuotes } from 'commonApp/apiServiceUtils';

export interface DynamicTableResponse {
  columnNames: string[];
  tableData: Record<string, any>[];
}

const DEFAULT_DATABASE_ID = '09d8e037-0005-4887-abde-112a529de2b8';

function getBaseApiUrl(): string {
  return process.env.REACT_APP_DATA_API_URL ?? 'http://localhost:50005';
}

/**
 * Build execute-sql payload using the simple pattern where `columns` can be empty
 * (backend will return CSV with header when available).
 */
function buildTableQueryPayload(tableName: string, databaseId?: string, page = 1, pageSize = 100) {
  return {
    executeInParallel: true,
    sqlQueries: [
      {
        name: tableName,
        query: {
          databaseId: databaseId ?? DEFAULT_DATABASE_ID,
          columns: [],
          tables: [tableName],
          searchFilter: { conditionOperator: 0, filters: [] },
          orderBy: [],
          page,
          pageSize,
          caseStatements: []
        },
        includeRecordsCount: true
      }
    ]
  };
}

/**
 * Secondary payload to read column names from information_schema.columns
 * if the table exists but contains zero rows.
 */
function buildColumnsMetaPayload(tableName: string, databaseId?: string) {
  return {
    executeInParallel: false,
    sqlQueries: [
      {
        name: `${tableName}_columns`,
        query: {
          databaseId: databaseId ?? DEFAULT_DATABASE_ID,
          columns: [
            { dboName: 'information_schema.columns', columnName: 'ordinal_position', dataType: 'int', aliasName: 'ordinal_position', output: true },
            { dboName: 'information_schema.columns', columnName: 'column_name', dataType: 'string', aliasName: 'column_name', output: true }
          ],
          tables: ['information_schema.columns'],
          searchFilter: {
            conditionOperator: 0,
            filters: [
              { propertyName: 'table_name', value: tableName },
              { propertyName: 'table_schema', value: 'public' }
            ]
          },
          orderBy: [{ columnName: 'ordinal_position', sortType: 1 }],
          page: 0,
          pageSize: 1000,
          caseStatements: []
        },
        includeRecordsCount: false
      }
    ]
  };
}

async function postPayload(payload: any) {
  const baseUrl = getBaseApiUrl();
  const API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
  const url = `${baseUrl}${API_PATH}`;
  const resp = await axios.post(url, payload);
  return resp.data;
}

function parseCsvMatrix(csvData: string[], tableSchema?: any[]) {
  if (!Array.isArray(csvData) || csvData.length === 0) return { columnNames: [], rows: [] };
  const headerLine = csvData[0] ?? '';
  const columnNames = headerLine.split('|').map((c) => stripQuotes(String(c ?? '')).trim());
  
  // Build a map of column name to data type for type conversion
  const columnTypeMap: Record<string, string> = {};
  if (Array.isArray(tableSchema)) {
    tableSchema.forEach((col) => {
      const colName = col?.columnName ?? col?.ColumnName;
      const dataType = col?.dataType ?? col?.DataType;
      if (colName) {
        columnTypeMap[colName.toLowerCase()] = (dataType || '').toLowerCase();
      }
    });
  }
  
  const rows = (csvData.length > 1 ? csvData.slice(1) : []).map((line) => {
    const cols = line.split('|').map((v) => stripQuotes(String(v ?? '')).trim());
    const obj: Record<string, any> = {};
    columnNames.forEach((hdr, idx) => {
      if (idx >= cols.length) {
        obj[hdr] = null;
        return;
      }
      
      const rawValue = cols[idx];
      const dataType = columnTypeMap[hdr.toLowerCase()];
      
      // Convert based on data type
      if (!rawValue || rawValue === '' || rawValue.toLowerCase() === 'null') {
        obj[hdr] = null;
      } else if (dataType === 'boolean' || dataType === 'bool') {
        obj[hdr] = rawValue.toLowerCase() === 'true';
      } else if (dataType === 'int32' || dataType === 'int64' || dataType === 'int16' || dataType === 'int') {
        const parsed = parseInt(rawValue, 10);
        obj[hdr] = isNaN(parsed) ? rawValue : parsed;
      } else if (dataType === 'double' || dataType === 'float' || dataType === 'decimal') {
        const parsed = parseFloat(rawValue);
        obj[hdr] = isNaN(parsed) ? rawValue : parsed;
      } else {
        obj[hdr] = rawValue;
      }
    });
    return obj;
  });
  return { columnNames, rows };
}

/**
 * Fetch table column names and rows for a table name.
 * - Tries to use the normal data query which may return CSV header + rows.
 * - If no rows are returned but the table exists, falls back to querying information_schema.columns
 *   to retrieve column names and returns an empty rows array.
 */
export async function fetchTableDataByName(
  tableName: string,
  databaseId?: string,
  page = 1,
  pageSize = 100
): Promise<DynamicTableResponse> {
  try {
    const payload = buildTableQueryPayload(tableName, databaseId, page, pageSize);
    const root = await postPayload(payload);

    // Prefer csvData when present (it preserves header even if there are no rows)
    const csvData: string[] | undefined = root?.data?.[0]?.value?.csvData;
    const tableSchema: any[] | undefined = root?.data?.[0]?.value?.tableSchema;
    if (Array.isArray(csvData) && csvData.length > 0) {
      const parsed = parseCsvMatrix(csvData, tableSchema);
      return { columnNames: parsed.columnNames, tableData: parsed.rows };
    }

    // Fallback to records arrays if present (older response shapes)
    const records = root?.sqlResults?.[0]?.records ?? root?.results?.[0]?.records ?? root?.records ?? [];
    if (Array.isArray(records) && records.length > 0) {
      const columnNames = Object.keys(records[0] ?? {});
      return { columnNames, tableData: records };
    }

    // If we reached here there were no rows. Try to read column metadata from information_schema
    const metaPayload = buildColumnsMetaPayload(tableName, databaseId);
    const metaRoot = await postPayload(metaPayload);
    const metaCsv: string[] | undefined = metaRoot?.data?.[0]?.value?.csvData;
    if (Array.isArray(metaCsv) && metaCsv.length > 1) {
      // metaCsv rows: header | ordinal_position|column_name  then data rows
      const parsedMeta = parseCsvMatrix(metaCsv);
      // parsedMeta.rows contain objects with ordinal_position and column_name
      const columnNames = parsedMeta.rows.map((r) => r['column_name']).filter(Boolean);
      return { columnNames, tableData: [] };
    }

    // final fallback: return empty structure
    return { columnNames: [], tableData: [] };
  } catch (err) {
    console.error('fetchTableDataByName: failed for', tableName, err);
    return { columnNames: [], tableData: [] };
  }
}

export default { fetchTableDataByName };
