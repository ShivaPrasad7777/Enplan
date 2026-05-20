// Shared helper functions for nifiApiService to eliminate duplication
import { ProcessGroupRevision } from './nifiApiService';
import { getOrGenerateClientId } from './nifiApiServiceUtils';

/**
 * Create a revision object with optional client ID
 * This eliminates duplication of the pattern: { clientId: getOrGenerateClientId(clientId), version: 0 }
 */
export const createRevision = (clientId?: string, version: number = 0): ProcessGroupRevision => {
  return {
    clientId: getOrGenerateClientId(clientId),
    version,
  };
};

/**
 * Create a request payload with revision for process group operations
 * This eliminates duplication of request payload creation patterns
 */
export const createProcessGroupRequestPayload = (
  component: any,
  clientId?: string,
  version: number = 0
): { revision: ProcessGroupRevision; disconnectedNodeAcknowledged: boolean; component: any } => {
  return {
    revision: createRevision(clientId, version),
    disconnectedNodeAcknowledged: false,
    component,
  };
};

/**
 * Create a revision object from an existing revision (for updates)
 * This eliminates duplication when updating existing resources
 */
export const createRevisionFromExisting = (
  existingRevision: { version?: number; clientId?: string },
  newClientId?: string
): ProcessGroupRevision => {
  return {
    clientId: getOrGenerateClientId(newClientId ?? existingRevision.clientId),
    version: existingRevision.version ?? 0,
  };
};

/**
 * Create a request payload with disconnectedNodeAcknowledged pattern
 * This eliminates duplication of the pattern: { ..., disconnectedNodeAcknowledged: false, ... }
 */
export const createRequestPayloadWithDisconnected = <T extends Record<string, any>>(
  data: T
): T & { disconnectedNodeAcknowledged: boolean } => {
  return {
    ...data,
    disconnectedNodeAcknowledged: false,
  };
};

