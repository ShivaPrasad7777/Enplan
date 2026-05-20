/**
 * Common API patterns for reducing duplication
 */

/**
 * Common API configuration structure
 */
export interface ApiConfiguration {
  tableName: string;
  columns: string[];
  searchFilter?: any;
  basePath: string;
  environmentVariable: string;
}

/**
 * Common header mapping structure for DTOs
 */
export interface HeaderMapping {
  [key: string]: string;
}

/**
 * Standard DTO field mapping for common fields
 */
export const createStandardDtoFields = (rowData: any) => ({
  id: String(rowData.id ?? ''),
  created_at: String(rowData.created_at ?? ''),
  updated_at: String(rowData.updated_at ?? ''),
  is_active: rowData.is_active,
});

/**
 * Common string field extraction
 */
export const extractStringField = (rowData: any, fieldName: string): string => {
  return String(rowData[fieldName] ?? '');
};

/**
 * Common boolean field extraction with parsing
 */
export const extractBooleanField = (rowData: any, fieldName: string): boolean => {
  // Simple boolean parsing - can be enhanced based on existing parseBool logic
  if (typeof rowData[fieldName] === 'boolean') {
    return rowData[fieldName];
  }
  const stringValue = String(rowData[fieldName] || '').toLowerCase();
  return stringValue === 'true' || stringValue === '1' || stringValue === 't';
};