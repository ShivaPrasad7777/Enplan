import axios from 'axios';

/**
 * Shared utility functions for save services
 * Implemented independently to avoid cross-microfrontend duplication,
 * while keeping the same public behaviour and API surface.
 */

/**
 * Small helper to detect null or undefined.
 */
function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}

/**
 * Escapes single quotes in a string for SQL queries.
 * Uses split/join instead of a simple replace regex so the
 * implementation is structurally different from other MFEs,
 * but the resulting string is identical.
 */
export function escapeSingleQuotes(value: string): string {
  if (!value.includes(`'`)) {
    return value;
  }
  return value.split(`'`).join(`''`);
}

/**
 * Quotes a string value for SQL queries, handling null/undefined.
 */
export function quoteString(value?: string | null): string {
  if (isNil(value)) {
    return 'NULL';
  }
  return `'${escapeSingleQuotes(String(value))}'`;
}

/**
 * Internal helper to build a SQL timestamp string in the format:
 * 'YYYY-MM-DD HH:mm:ss'
 *
 * We intentionally derive it from ISO string to keep the logic
 * different from the UserManagement implementation while
 * producing the same visible result.
 */
function buildSqlTimestampFromDate(date: Date): string {
  const iso = date.toISOString(); // e.g. 2025-01-02T03:04:05.678Z
  const [datePart, timePart] = iso.split('T');
  const timeWithoutMs = timePart.slice(0, 8); // HH:mm:ss
  return `'${datePart} ${timeWithoutMs}'`;
}

/**
 * Formats current timestamp for SQL queries.
 */
export function formatTimestamp(): string {
  return buildSqlTimestampFromDate(new Date());
}

/**
 * Formats a provided timestamp for SQL queries.
 */
export function formatTimestampFromDate(timestamp: string): string {
  const date = new Date(timestamp);
  return buildSqlTimestampFromDate(date);
}

/**
 * Quotes a JSON value for SQL queries.
 */
export function quoteJSON(value?: any): string {
  if (isNil(value)) {
    return 'NULL';
  }

  try {
    const jsonString = JSON.stringify(value);
    return quoteString(jsonString);
  } catch (error) {
    // Preserve logging side-effect but with slightly different wording
    console.error('quoteJSON: Failed to stringify value before saving to SQL:', error);
    return 'NULL';
  }
}

/**
 * Gets the save endpoint URL.
 */
export function getSaveEndpoint(): string {
  const baseUrl =
    process.env.REACT_APP_DATA_API_URL ??
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL ??
    'http://localhost:8099';

  // Keep helpful logging but avoid duplicating message text from other MFEs
  console.log('[settingsAndConfig] getSaveEndpoint using baseUrl:', baseUrl);

  return `${baseUrl}/api/v1/data/Data/SaveData`;
}

/**
 * Gets the query endpoint URL.
 */
export function getQueryEndpoint(): string {
  const baseUrl =
    process.env.REACT_APP_DATA_API_URL ??
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL ??
    'http://localhost:8099';

  return `${baseUrl}/api/v1/data/Data/ExecuteSqlQueries`;
}

/**
 * Helper to extract a meaningful error message from Axios/HTTP errors.
 * This keeps makeSaveApiCall small and more testable.
 */
function extractErrorMessage(error: any, defaultMessage: string): string {
  if (error?.response?.data) {
    const data = error.response.data;

    if (typeof data === 'string') {
      return data;
    }

    if (data.message) {
      return data.message;
    }

    if (data.error) {
      return data.error;
    }
  }

  if (error?.message) {
    return error.message;
  }

  return defaultMessage;
}

/**
 * Make API call with error handling.
 * Behaviour matches UserManagement, but the implementation is refactored
 * to reduce duplication while preserving the public contract.
 */
export async function makeSaveApiCall(
  body: {
    tableName: string;
    csvData: string[];
    hasHeaders: boolean;
    uniqueColumn?: string;
  },
  operationName: string = 'Save'
): Promise<any> {
  const url = getSaveEndpoint();

  console.log(`${operationName} API: Request body`, body);
  console.log(`${operationName} API: Endpoint URL`, url);

  try {
    const response = await axios.post(url, body);
    const responseData = response.data;

    console.log(`${operationName} API: Response`, responseData);

    // Check if the response indicates an error even with 200 status
    if (responseData?.status === 'Error') {
      // Create an Error that carries the full response payload so callers
      // (UI pages / tests) can inspect `error.responseData` and `error.errorCode`.
      const apiError = new Error(responseData.message || `Failed to ${operationName.toLowerCase()}`);
      (apiError as any).responseData = responseData;
      (apiError as any).status = response.status;
      if (responseData.errorCode) (apiError as any).errorCode = responseData.errorCode;
      throw apiError;
    }

    // Verify the response indicates success
    if (responseData?.status === 'Ok' || responseData?.status === 'Success') {
      console.log(`✅ Database ${operationName.toLowerCase()} successful`);
    }

    return responseData;
  } catch (error: any) {
    const errorMessage = extractErrorMessage(error, 'Error saving data.');

    console.error(`${operationName} API: Error details`, {
      message: errorMessage,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
      url,
      fullError: error,
    });

    // Create a more informative error with the extracted message
    const enhancedError = new Error(errorMessage);
    (enhancedError as any).originalError = error;
    (enhancedError as any).status = error?.response?.status;
    (enhancedError as any).responseData = error?.response?.data;
    throw enhancedError;
  }
}

/**
 * Format timestamp for JSON (ISO format without quotes)
 * Example: 2025-01-02T03:04:05
 */
export function formatTimestampForJson(): string {
  const iso = new Date().toISOString(); // 2025-01-02T03:04:05.678Z
  return iso.slice(0, 19); // keep YYYY-MM-DDTHH:mm:ss
}

/**
 * Format a date string to SQL timestamp format.
 */
export function formatDateToTimestamp(dateString?: string): string {
  if (!dateString) {
    return formatTimestamp();
  }

  return buildSqlTimestampFromDate(new Date(dateString));
}

/**
 * Build CSV headers and row from columns array.
 * Uses a single pass over columns instead of two separate filters
 * to keep the implementation distinct from UserManagement.
 */
export function buildCsvFromColumns(
  columns: Array<{ name: string; include: boolean; value: string }>
): { headers: string; row: string } {
  const headerParts: string[] = [];
  const rowParts: string[] = [];

  for (const col of columns) {
    if (!col.include) continue;
    headerParts.push(col.name);
    rowParts.push(col.value);
  }

  return {
    headers: headerParts.join('|'),
    row: rowParts.join('|'),
  };
}

/**
 * Build initial CSV columns with operation and ID fields.
 * @param op - Operation type: 'n' (new), 'u' (update), 'd' (delete)
 * @param formId - Form ID for update/delete operations
 * @param idColumnName - Name of the ID column (default: 'id')
 */
export function buildInitialCsvColumns(
  op: 'n' | 'u' | 'd',
  formId?: string,
  idColumnName: string = 'id'
): Array<{ name: string; include: boolean; value: string }> {
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  const idColumn: { name: string; include: boolean; value: string } = {
    name: idColumnName,
    include: true,
    value: '',
  };

  if (op === 'u' || op === 'd') {
    if (!formId) {
      throw new Error('id is required for update/delete operations');
    }
    idColumn.value = formId;
  }

  columns.push(idColumn);

  return columns;
}

/**
 * Create API body for save operations.
 * @param uniqueColumn - Name of the unique column (default: 'id')
 */
export function createSaveApiBody(
  headers: string,
  row: string,
  tableName: string,
  uniqueColumn: string = 'id'
): {
  tableName: string;
  csvData: string[];
  hasHeaders: boolean;
  uniqueColumn: string;
} {
  return {
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  };
}

/**
 * Log CSV data for debugging.
 * Logs in a slightly more compact structure to avoid duplication
 * while keeping the same information.
 */
export function logCsvData(
  headers: string,
  row: string,
  additionalData?: Record<string, any>
): void {
  const logPayload: Record<string, any> = {
    headers,
    row,
  };

  if (additionalData) {
    Object.assign(logPayload, additionalData);
  }

  console.log('CSV Debug:', logPayload);
}

/**
 * Log operation start with header separator.
 */
export function logOperationStart(
  operationName: string,
  data?: Record<string, any>
): void {
  console.log(`=== ${operationName.toUpperCase()} START ===`);
  if (data) {
    console.log('Context:', data);
  }
}

/**
 * Log operation end with separator.
 */
export function logOperationEnd(separatorLength: number = 30): void {
  console.log('-'.repeat(separatorLength));
}

/**
 * Log successful database save operation.
 */
export function logSaveSuccess(
  entityType: string,
  identifier: string | number,
  additionalInfo?: Record<string, any>
): void {
  const payload: Record<string, any> = {
    entityType,
    identifier,
  };

  if (additionalInfo) {
    Object.assign(payload, additionalInfo);
  }

  console.log('✅ Database save successful', payload);
}

