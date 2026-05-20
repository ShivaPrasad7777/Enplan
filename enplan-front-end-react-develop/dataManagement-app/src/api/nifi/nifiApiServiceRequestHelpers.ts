// Shared request creation helpers to eliminate duplication in nifiApiService.ts
import { createRevision, createRevisionFromExisting } from './nifiApiServiceHelpers';

/**
 * Create a processor run status request payload
 * This eliminates duplication between enableProcessor and disableProcessor
 */
export const createProcessorRunStatusRequest = (
  processor: any,
  state: 'STOPPED' | 'DISABLED',
  clientId?: string
) => {
  const version = processor.revision?.version ?? 0;
  return {
    revision: createRevisionFromExisting(
      { version, clientId: processor.revision?.clientId },
      clientId
    ),
    disconnectedNodeAcknowledged: false,
    state: state,
  };
};

/**
 * Create a request payload with revision and disconnectedNodeAcknowledged
 * This eliminates duplication of the pattern: { revision: ..., disconnectedNodeAcknowledged: false, ... }
 */
export const createRequestWithRevision = <T extends Record<string, any>>(
  data: T,
  clientId?: string,
  version: number = 0
): T & { revision: any; disconnectedNodeAcknowledged: boolean } => {
  return {
    ...data,
    revision: createRevision(clientId, version),
    disconnectedNodeAcknowledged: false,
  };
};

/**
 * Create a request payload with revision from existing and disconnectedNodeAcknowledged
 */
export const createRequestWithRevisionFromExisting = <T extends Record<string, any>>(
  data: T,
  existingRevision: { version?: number; clientId?: string },
  newClientId?: string
): T & { revision: any; disconnectedNodeAcknowledged: boolean } => {
  return {
    ...data,
    revision: createRevisionFromExisting(existingRevision, newClientId),
    disconnectedNodeAcknowledged: false,
  };
};


