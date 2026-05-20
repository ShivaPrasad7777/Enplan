// Shared processor operation helpers to eliminate duplication
import { logDetailedError } from '../../utils/errorLogger';
import { createProcessorRunStatusRequest } from './nifiApiServiceRequestHelpers';

// Type alias for HTTP methods
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Handle processor state change (enable/disable)
 * This eliminates duplication between enableProcessor and disableProcessor
 */
export const handleProcessorStateChange = async (
  processorId: string,
  state: 'STOPPED' | 'DISABLED',
  action: 'enable' | 'disable',
  getProcessor: (id: string) => Promise<any>,
  makeAuthenticatedRequestFn: (url: string, method: HttpMethod, data?: any, errorMessage?: string, logRequest?: boolean | undefined, logResponse?: boolean | undefined) => Promise<any>,
  clientId?: string
): Promise<any> => {
  try {
    console.log(`Fetching current version for processor:`, processorId);
    const processor = await getProcessor(processorId);
    
    const requestData = createProcessorRunStatusRequest(processor, state, clientId);

    const url = `/nifi-api/processors/${processorId}/run-status`;
    
    console.log(`${action === 'enable' ? 'Enabling' : 'Disabling'} processor:`, processorId);
    console.log('Request URL:', url);
    console.log('Request payload:', JSON.stringify(requestData, null, 2));

    const response = await makeAuthenticatedRequestFn(
      url,
      'PUT',
      requestData,
      `Failed to ${action} processor`,
      false,
      false
    );

    console.log(`Processor ${action === 'enable' ? 'enabled' : 'disabled'} successfully`);
    return response;
  } catch (error: any) {
    logDetailedError(`Failed to ${action} processor`, error);
    throw error;
  }
};

