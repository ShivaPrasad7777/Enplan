import { initializeLayout } from '../../src/pages/layoutInitialization';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';

jest.mock('../../src/api/nifi/nifiApiService');

describe('layoutInitialization', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initializeLayout', () => {
    it('should authenticate, get flow status, and fetch root process group ID', async () => {
      const setParentGroupId = jest.fn();
      const setLoading = jest.fn();
      (nifiApiService.authenticate as jest.Mock).mockResolvedValue(undefined);
      (nifiApiService.getFlowStatus as jest.Mock).mockResolvedValue(undefined);
      (nifiApiService.getRootProcessGroupId as jest.Mock).mockResolvedValue('root-id');

      await initializeLayout(setParentGroupId, setLoading);

      expect(nifiApiService.authenticate).toHaveBeenCalled();
      expect(nifiApiService.getFlowStatus).toHaveBeenCalled();
      expect(nifiApiService.getRootProcessGroupId).toHaveBeenCalled();
      expect(setParentGroupId).toHaveBeenCalledWith('root-id');
      expect(setLoading).toHaveBeenCalledWith(false);
    });

    it('should handle authentication error', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const setParentGroupId = jest.fn();
      const setLoading = jest.fn();
      (nifiApiService.authenticate as jest.Mock).mockRejectedValue(new Error('Auth failed'));

      await initializeLayout(setParentGroupId, setLoading);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Login failed', expect.any(Error));
      expect(setLoading).toHaveBeenCalledWith(false);

      consoleErrorSpy.mockRestore();
    });

    it('should handle root process group ID fetch error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const setParentGroupId = jest.fn();
      const setLoading = jest.fn();
      (nifiApiService.authenticate as jest.Mock).mockResolvedValue(undefined);
      (nifiApiService.getFlowStatus as jest.Mock).mockResolvedValue(undefined);
      (nifiApiService.getRootProcessGroupId as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

      await initializeLayout(setParentGroupId, setLoading);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to fetch root process group ID:', expect.any(Error));
      expect(setLoading).toHaveBeenCalledWith(false);
      expect(setParentGroupId).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should use initialParentGroupId when provided', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setParentGroupId = jest.fn();
      const setLoading = jest.fn();
      (nifiApiService.authenticate as jest.Mock).mockResolvedValue(undefined);
      (nifiApiService.getFlowStatus as jest.Mock).mockResolvedValue(undefined);
      (nifiApiService.getRootProcessGroupId as jest.Mock).mockResolvedValue('root-id');

      await initializeLayout(setParentGroupId, setLoading, 'initial-id');

      expect(nifiApiService.authenticate).toHaveBeenCalled();
      expect(nifiApiService.getFlowStatus).toHaveBeenCalled();
      expect(nifiApiService.getRootProcessGroupId).not.toHaveBeenCalled();
      expect(setParentGroupId).toHaveBeenCalledWith('initial-id');
      expect(consoleLogSpy).toHaveBeenCalledWith('Using initial parentGroupId from URL:', 'initial-id');
      expect(setLoading).toHaveBeenCalledWith(false);

      consoleLogSpy.mockRestore();
    });

    it('should always set loading to false in finally block', async () => {
      const setParentGroupId = jest.fn();
      const setLoading = jest.fn();
      (nifiApiService.authenticate as jest.Mock).mockRejectedValue(new Error('Auth failed'));

      await initializeLayout(setParentGroupId, setLoading);

      expect(setLoading).toHaveBeenCalledWith(false);
    });
  });
});

