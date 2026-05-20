// Import shared utility functions from saveServiceUtils to avoid duplication
import {
  formatTimestamp,
  formatTimestampForJson,
  formatDateToTimestamp,
  makeSaveApiCall,
  buildCsvFromColumns,
  buildInitialCsvColumns as buildInitialCsvColumnsBase,
  createSaveApiBody as createSaveApiBodyBase,
  logCsvData,
  logOperationStart,
  logOperationEnd,
  logSaveSuccess,
} from '../utils/saveServiceUtils';

// Re-export functions that don't need customization
export { formatTimestampForJson, formatDateToTimestamp, makeSaveApiCall, buildCsvFromColumns, logCsvData, logOperationStart, logOperationEnd, logSaveSuccess };

/**
 * Add timestamp field to columns array
 */
export const addTimestampField = (
  columns: Array<{ name: string; include: boolean; value: string }>,
  fieldName: string,
  timestamp?: string
): void => {
  const value = timestamp ? formatDateToTimestamp(timestamp) : formatTimestamp();
  columns.push({ name: fieldName, include: true, value });
};

/**
 * Build initial CSV columns with operation and ID fields
 * Wrapper that defaults to 'config_id' for settingsAndConfig-app
 */
export function buildInitialCsvColumns(
  op: 'n' | 'u' | 'd',
  formId?: string
): Array<{ name: string; include: boolean; value: string }> {
  return buildInitialCsvColumnsBase(op, formId, 'config_id');
}

/**
 * Create API body for save operations
 * Wrapper that defaults to 'config_id' for settingsAndConfig-app
 */
export function createSaveApiBody(headers: string, row: string, tableName: string, uniqueColumn: string = 'config_id'): {
  tableName: string;
  csvData: string[];
  hasHeaders: boolean;
  uniqueColumn: string;
} {
  return createSaveApiBodyBase(headers, row, tableName, uniqueColumn);
}




