import { buildCsvFromColumns, logOperationStart, logCsvData, logOperationEnd } from './serviceUtils';
import { quoteString, formatTimestamp } from '../utils/saveServiceUtils';

export function finalizeCsvAndLog(
  operationLabel: string,
  columns: Array<{ name: string; include: boolean; value: string }>,
  context?: Record<string, any>,
  separatorLength: number = 24
): { headers: string; row: string } {
  const { headers, row } = buildCsvFromColumns(columns);

  logOperationStart(operationLabel, context);
  logCsvData(headers, row);
  logOperationEnd(separatorLength);

  return { headers, row };
}

// Type alias for operation type
export type OperationType = 'n' | 'u' | 'd';

// Helper: push ID column based on operation
export function addIdColumn(
  columns: Array<{ name: string; include: boolean; value: string }>,
  op: OperationType,
  id?: number | string
) {
  if (op === 'u' || op === 'd') {
    if (!id && id !== 0) {
      throw new Error('id is required for update/delete operations');
    }
    columns.push({ name: 'id', include: true, value: String(id) });
  } else {
    columns.push({ name: 'id', include: true, value: '' });
  }
}

// Helper: push created_at/updated_at timestamps
export function addTimestamps(
  columns: Array<{ name: string; include: boolean; value: string }>,
  op: OperationType
) {
  if (op === 'n') {
    columns.push({ name: 'created_at', include: true, value: formatTimestamp() });
  }
  if (op === 'u' || op === 'n') {
    columns.push({ name: 'updated_at', include: true, value: formatTimestamp() });
  }
}

// Helper: push an optional quoted field if value present (null/undefined skipped)
export function pushOptionalQuoted(
  columns: Array<{ name: string; include: boolean; value: string }>,
  name: string,
  value?: string | null
) {
  if (value !== undefined && value !== null) {
    columns.push({ name, include: true, value: quoteString(value) });
  }
}

// Helper: push is_active with sensible default
export function addIsActiveColumn(
  columns: Array<{ name: string; include: boolean; value: string }>,
  isActive: boolean | undefined | null,
  defaultForNew: boolean = true,
  op: OperationType = 'n'
) {
  const resolved = isActive ?? (op === 'n' ? defaultForNew : false);
  columns.push({ name: 'is_active', include: true, value: resolved ? 'true' : 'false' });
}
