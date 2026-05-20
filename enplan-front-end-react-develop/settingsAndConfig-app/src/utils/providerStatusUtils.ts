/**
 * Common provider status parsing utilities
 * Extracts boolean parsing logic used across multiple components
 */

/**
 * Standardized boolean parser for provider active/enable status
 */
export const parseBooleanStatus = (value: any): boolean => {
  if (typeof value === 'boolean') {
    return value;
  }
  
  const stringValue = String(value || '').toLowerCase();
  return stringValue === 'true' || stringValue === '1' || stringValue === 't';
};

/**
 * Creates provider objects with standardized status parsing
 */
export const createProviderObject = (
  record: any,
  providerType: string,
  gatewayName: string,
  description?: string
) => ({
  id: record.id ? String(record.id) : '',
  provider: providerType,
  gatewayName: gatewayName ?? 'Default',
  description: description ?? undefined,
  is_active: parseBooleanStatus(record.is_active),
  is_enable: parseBooleanStatus(record.is_active), // Keep both for consistency
});

/**
 * Maps array of records to provider objects with consistent status parsing
 */
export const mapRecordsToProviders = <T extends { id: any; is_active: any }>(
  records: T[],
  providerType: string,
  getGatewayName: (record: T) => string,
  description?: string
) => {
  return records.map(record => 
    createProviderObject(record, providerType, getGatewayName(record), description)
  );
};

/**
 * Generic boolean parser with fallback (reusable from existing codebase)
 */
export const parseBool = (value: any): boolean => {
  return parseBooleanStatus(value);
};