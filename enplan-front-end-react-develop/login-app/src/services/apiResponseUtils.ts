import { parseCsvToDtos } from 'commonApp/apiServiceUtils';

export const DATA_API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';

export function getDataApiUrl(): string {
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  return baseUrl ? `${baseUrl}${DATA_API_PATH}` : DATA_API_PATH;
}

export function buildMappingFromCols(cols: any[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const c of cols) {
    if (c.output && c.aliasName) mapping[c.aliasName] = c.aliasName;
  }
  return mapping;
}

export function extractRecordsFromRoot(root: any, key: string | null, cols: any[]): any[] {
  const dataEntry = key && Array.isArray(root?.data) ? root.data.find((d: any) => d?.key === key) : null;

  const extractor = (entry: any) => {
    if (!entry) return [];
    const v = entry.value ?? entry;
    if (v.records && Array.isArray(v.records)) return v.records;
    if (v.csvData && Array.isArray(v.csvData)) {
      const mapping = buildMappingFromCols(cols);
      return parseCsvToDtos(v.csvData, mapping, (r: any) => r);
    }
    if (Array.isArray(v)) return v;
    return [];
  };

  let records = extractor(dataEntry);
  if ((!records || records.length === 0) && Array.isArray(root?.sqlResults?.[0]?.records)) {
    records = root.sqlResults[0].records;
  }
  return records ?? [];
}

export function resolveString(obj: any, ...keys: string[]): string {
  for (const k of keys) {
    if (obj?.[k] !== undefined && obj[k] !== null) return String(obj[k]);
  }
  return '';
}

export function resolveBool(obj: any, key: string): boolean {
  const v = obj?.[key];
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v === 1;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    return s === 'true' || s === '1' || s === 't' || s === 'yes' || s === 'y';
  }
  return false;
}

export function resolveJsonField(obj: any, key: string): any {
  const v = obj?.[key];
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'object') return v;
  if (typeof v === 'string') {
    try { return JSON.parse(v); } catch (e) { return v; }
  }
  return v;
}

export function safeSetSessionItem(key: string, value: any): void {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore storage failures */ }
}

export default {
  getDataApiUrl,
  extractRecordsFromRoot,
  resolveString,
  resolveBool,
  resolveJsonField,
  safeSetSessionItem
};
