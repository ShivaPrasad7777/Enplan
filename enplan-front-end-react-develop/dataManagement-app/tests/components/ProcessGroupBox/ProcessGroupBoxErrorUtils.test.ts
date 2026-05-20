import {
  logProcessorConfigError,
  logProcessGroupConfigError,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxErrorUtils';

describe('ProcessGroupBoxErrorUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('logProcessorConfigError', () => {
    it('should log processor config error with details', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = {
        message: 'Test error',
        response: {
          data: { detail: 'Error detail' },
          status: 500,
        },
        config: {
          url: '/api/processor',
        },
      };

      logProcessorConfigError('Test Context', error);

      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Failed to load processor configuration:', error);
      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Error details:', {
        message: 'Test error',
        response: { detail: 'Error detail' },
        status: 500,
        url: '/api/processor',
      });

      consoleErrorSpy.mockRestore();
    });

    it('should handle error without response', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = {
        message: 'Test error',
      };

      logProcessorConfigError('Test Context', error);

      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Failed to load processor configuration:', error);
      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Error details:', {
        message: 'Test error',
        response: undefined,
        status: undefined,
        url: undefined,
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('logProcessGroupConfigError', () => {
    it('should log process group config error with details', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = {
        message: 'Test error',
        response: {
          data: { detail: 'Error detail' },
          status: 500,
        },
        config: {
          url: '/api/process-group',
        },
      };

      logProcessGroupConfigError('Test Context', error);

      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Failed to load process group configuration:', error);
      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Error details:', {
        message: 'Test error',
        response: { detail: 'Error detail' },
        status: 500,
        url: '/api/process-group',
      });

      consoleErrorSpy.mockRestore();
    });

    it('should handle error without response', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = {
        message: 'Test error',
      };

      logProcessGroupConfigError('Test Context', error);

      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Failed to load process group configuration:', error);
      expect(consoleErrorSpy).toHaveBeenCalledWith('[Test Context] Error details:', {
        message: 'Test error',
        response: undefined,
        status: undefined,
        url: undefined,
      });

      consoleErrorSpy.mockRestore();
    });
  });
});

