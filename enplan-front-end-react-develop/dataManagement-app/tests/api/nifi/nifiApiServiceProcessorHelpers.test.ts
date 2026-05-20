import {
  handleProcessorStateChange,
} from '../../../src/api/nifi/nifiApiServiceProcessorHelpers';
import { createProcessorRunStatusRequest } from '../../../src/api/nifi/nifiApiServiceRequestHelpers';
import { logDetailedError } from '../../../src/utils/errorLogger';

jest.mock('../../../src/api/nifi/nifiApiServiceRequestHelpers');
jest.mock('../../../src/utils/errorLogger');

describe('nifiApiServiceProcessorHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleProcessorStateChange', () => {
    const mockProcessor = {
      id: 'processor-id',
      revision: {
        version: 5,
        clientId: 'client-id',
      },
    };
    const mockGetProcessor = jest.fn().mockResolvedValue(mockProcessor);
    const mockMakeAuthenticatedRequest = jest.fn().mockResolvedValue({ success: true });

    it('should enable processor successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (createProcessorRunStatusRequest as jest.Mock).mockReturnValue({
        revision: { clientId: 'client-id', version: 5 },
        state: 'STOPPED',
      });

      const result = await handleProcessorStateChange(
        'processor-id',
        'STOPPED',
        'enable',
        mockGetProcessor,
        mockMakeAuthenticatedRequest,
        'client-id'
      );

      expect(consoleLogSpy).toHaveBeenCalledWith('Fetching current version for processor:', 'processor-id');
      expect(mockGetProcessor).toHaveBeenCalledWith('processor-id');
      expect(createProcessorRunStatusRequest).toHaveBeenCalledWith(mockProcessor, 'STOPPED', 'client-id');
      expect(mockMakeAuthenticatedRequest).toHaveBeenCalledWith(
        '/nifi-api/processors/processor-id/run-status',
        'PUT',
        expect.any(Object),
        'Failed to enable processor',
        false,
        false
      );
      expect(consoleLogSpy).toHaveBeenCalledWith('Processor enabled successfully');
      expect(result).toEqual({ success: true });

      consoleLogSpy.mockRestore();
    });

    it('should disable processor successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (createProcessorRunStatusRequest as jest.Mock).mockReturnValue({
        revision: { clientId: 'client-id', version: 5 },
        state: 'DISABLED',
      });

      const result = await handleProcessorStateChange(
        'processor-id',
        'DISABLED',
        'disable',
        mockGetProcessor,
        mockMakeAuthenticatedRequest,
        'client-id'
      );

      expect(consoleLogSpy).toHaveBeenCalledWith('Disabling processor:', 'processor-id');
      expect(consoleLogSpy).toHaveBeenCalledWith('Processor disabled successfully');
      expect(result).toEqual({ success: true });

      consoleLogSpy.mockRestore();
    });

    it('should handle error gracefully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const error = new Error('State change failed');
      mockMakeAuthenticatedRequest.mockRejectedValue(error);

      await expect(
        handleProcessorStateChange(
          'processor-id',
          'STOPPED',
          'enable',
          mockGetProcessor,
          mockMakeAuthenticatedRequest,
          'client-id'
        )
      ).rejects.toThrow('State change failed');

      expect(logDetailedError).toHaveBeenCalledWith('Failed to enable processor', error);

      consoleLogSpy.mockRestore();
    });
  });
});

