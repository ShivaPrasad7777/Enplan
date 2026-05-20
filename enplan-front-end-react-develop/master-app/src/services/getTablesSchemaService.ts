import axios from 'axios';

export interface ColumnSchema {
  name: string;
  dataType: string;
  isNullable: boolean;
  isPrimaryKey: boolean;
  fullyQualifiedName: string;
}

export interface TableSchema {
  schema: string;
  database: string;
  name: string;
  // older API used `columns`, UI code expects `columnMappings` with `columnName` field
  columns?: ColumnSchema[];
  columnMappings?: Array<{
    columnName: string;
    dataType: string;
    isNullable: boolean;
    isPrimaryKey: boolean;
    fullyQualifiedName?: string;
  }>;
  foreignKeys: any[];
}

export interface SchemaApiResponse {
  status: string;
  data: TableSchema[];
}

export interface GetTablesSchemaOptions {
  tableType?: number;
  includeColumns?: boolean;
  signal?: AbortSignal;
}

function getApiBaseUrl(): string {
  if (process.env.REACT_APP_DATA_API_URL) {
    return process.env.REACT_APP_DATA_API_URL;
  }
  return 'http://localhost:50005';
}

function preparePayload(tables: string | string[], options?: GetTablesSchemaOptions): any {
  const tablesList = Array.isArray(tables) ? tables : [tables];
  const payload: any = { tablesList };
  if (options?.tableType !== undefined) payload.tableType = options.tableType;
  if (options?.includeColumns !== undefined) payload.includeColumns = options.includeColumns;
  return payload;
}

/**
 * Fetch table schema(s) from API.
 * Throws on network / server errors. Caller should catch if needed.
 */
export async function getTablesSchema(
  tables: string | string[],
  options?: GetTablesSchemaOptions
): Promise<SchemaApiResponse> {
  const API_BASE = getApiBaseUrl();
  const API_PATH = '/api/v1/data/Data/GetTablesSchema';
  const endpoint = `${API_BASE}${API_PATH}`;

  try {
    const payload = preparePayload(tables, options);

    const response = await axios.post(endpoint, payload, {
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
      timeout: 30000,
      // axios supports AbortSignal in newer versions
      signal: options?.signal as any,
    });

    const respData = response.data;

    // If API already returns { status, data } shape, normalize each table entry
    const rawData = (respData && typeof respData === 'object' && 'data' in respData) ? respData.data : respData;

    const mapped = Array.isArray(rawData) ? rawData.map((tbl: any) => {
      // If table already has columnMappings in expected shape, return as-is
      if (Array.isArray(tbl?.columnMappings) && tbl.columnMappings.length > 0 && 'columnName' in tbl.columnMappings[0]) {
        return tbl;
      }

      // Map modern API shape { columns: [{ name, dataType, ... }] } to UI-friendly columnMappings
      const cols = Array.isArray(tbl?.columns) ? tbl.columns : [];
      const columnMappings = cols.map((c: any) => ({
        columnName: c?.name ?? c?.columnName ?? '',
        dataType: c?.dataType ?? c?.datatype ?? '',
        isNullable: Boolean(c?.isNullable ?? c?.isnullable ?? false),
        isPrimaryKey: Boolean(c?.isPrimaryKey ?? c?.isprimarykey ?? c?.isPrimary ?? false),
        fullyQualifiedName: c?.fullyQualifiedName ?? c?.fullyqualifiedname ?? c?.fullyQualified ?? undefined
      }));

      return {
        schema: tbl?.schema ?? tbl?.Schema ?? '',
        database: tbl?.database ?? tbl?.Database ?? '',
        name: tbl?.name ?? tbl?.Name ?? tbl?.tableName ?? '',
        columnMappings,
        foreignKeys: tbl?.foreignKeys ?? tbl?.foreign_keys ?? []
      };
    }) : [];

    return {
      status: respData?.status ?? 'Ok',
      data: mapped
    };
  } catch (err: any) {
    console.error('getTablesSchema: API call failed', err);
    if (err.response) {
      const message = err.response.data?.message || err.response.statusText || 'Request failed';
      throw new Error(`getTablesSchema error: ${message}`);
    }
    if (err.request) {
      throw new Error('getTablesSchema error: No response from server');
    }
    throw err;
  }
}

export default {
  getTablesSchema,
};
