// Utility functions for nifiApiService to eliminate duplication
import { generateUUID } from '../../utils/uuidUtils';

/**
 * Generate a client ID if not provided
 * Extracted to eliminate duplication across nifiApiService
 */
export function getOrGenerateClientId(clientId?: string): string {
  // Use crypto.randomUUID if available (will be polyfilled if not), otherwise use generateUUID directly
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return clientId ?? crypto.randomUUID();
  }
  return clientId ?? generateUUID();
}


