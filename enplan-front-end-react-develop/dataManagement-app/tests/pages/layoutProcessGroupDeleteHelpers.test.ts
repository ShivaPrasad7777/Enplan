import {
  handleProcessGroupDeleteRefresh,
} from '../../src/pages/layoutProcessGroupDeleteHelpers';
import { loadProcessorsWhenReady } from '../../src/pages/useLayoutProcessorsHelpers';
import { Processor } from '../../src/pages/useLayoutProcessors';

jest.mock('../../src/pages/useLayoutProcessorsHelpers');

describe('layoutProcessGroupDeleteHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('handleProcessGroupDeleteRefresh', () => {
    const mockSetProcessorsWithReposition = jest.fn();
    const mockRepositionProcessorsSideBySide = jest.fn((processors: Processor[]) => processors);
    const mockDispatch = jest.fn();

    it('should immediately remove deleted processor from state', async () => {
      const deletedProcessorId = 'proc-123';
      const mockProcessors: Processor[] = [
        {
          id: 'proc-123',
          name: 'Processor 1',
          position: { x: 0, y: 0 },
          parameterContext: '',
          runningCount: 0,
          stoppedCount: 0,
          invalidCount: 0,
          disabledCount: 0,
          activeRemotePortCount: 0,
          inactiveRemotePortCount: 0,
          queued: '',
          input: '',
          read: '',
          written: '',
          output: '',
          upToDateCount: 0,
          locallyModifiedCount: 0,
          staleCount: 0,
          locallyModifiedAndStaleCount: 0,
          syncFailureCount: 0,
        },
        {
          id: 'proc-456',
          name: 'Processor 2',
          position: { x: 100, y: 100 },
          parameterContext: '',
          runningCount: 0,
          stoppedCount: 0,
          invalidCount: 0,
          disabledCount: 0,
          activeRemotePortCount: 0,
          inactiveRemotePortCount: 0,
          queued: '',
          input: '',
          read: '',
          written: '',
          output: '',
          upToDateCount: 0,
          locallyModifiedCount: 0,
          staleCount: 0,
          locallyModifiedAndStaleCount: 0,
          syncFailureCount: 0,
        },
      ];

      mockSetProcessorsWithReposition.mockImplementation((updater) => {
        const result = updater(mockProcessors);
        return result;
      });

      (loadProcessorsWhenReady as jest.Mock).mockResolvedValue(undefined);

      await handleProcessGroupDeleteRefresh(
        'parent-id',
        true,
        mockDispatch as any,
        mockSetProcessorsWithReposition,
        mockRepositionProcessorsSideBySide,
        deletedProcessorId
      );

      expect(console.log).toHaveBeenCalledWith(
        `Immediately removed processor ${deletedProcessorId} from state`
      );
      expect(mockSetProcessorsWithReposition).toHaveBeenCalled();
      
      // Verify the updater function filters out the deleted processor
      const updaterCall = mockSetProcessorsWithReposition.mock.calls[0][0];
      const filtered = updaterCall(mockProcessors);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('proc-456');
    });

    it('should refresh processors from server after immediate removal', async () => {
      (loadProcessorsWhenReady as jest.Mock).mockResolvedValue(undefined);

      await handleProcessGroupDeleteRefresh(
        'parent-id',
        true,
        mockDispatch as any,
        mockSetProcessorsWithReposition,
        mockRepositionProcessorsSideBySide,
        'proc-123'
      );

      expect(loadProcessorsWhenReady).toHaveBeenCalledWith(
        mockDispatch,
        'parent-id',
        mockRepositionProcessorsSideBySide,
        mockSetProcessorsWithReposition
      );
      expect(console.log).toHaveBeenCalledWith(
        'Processors list refreshed immediately after deletion'
      );
    });

    it('should not update processors when not inside process group', async () => {
      await handleProcessGroupDeleteRefresh(
        'parent-id',
        false,
        mockDispatch as any,
        mockSetProcessorsWithReposition,
        mockRepositionProcessorsSideBySide
      );

      expect(mockSetProcessorsWithReposition).not.toHaveBeenCalled();
      expect(loadProcessorsWhenReady).not.toHaveBeenCalled();
    });

    it('should not refresh when no parentGroupId', async () => {
      await handleProcessGroupDeleteRefresh(
        null,
        true,
        mockDispatch as any,
        mockSetProcessorsWithReposition,
        mockRepositionProcessorsSideBySide
      );

      expect(console.error).toHaveBeenCalledWith('Parent group ID not available');
      expect(loadProcessorsWhenReady).not.toHaveBeenCalled();
    });

    it('should handle error gracefully', async () => {
      const error = new Error('Refresh failed');
      (loadProcessorsWhenReady as jest.Mock).mockRejectedValue(error);

      await handleProcessGroupDeleteRefresh(
        'parent-id',
        true,
        mockDispatch as any,
        mockSetProcessorsWithReposition,
        mockRepositionProcessorsSideBySide
      );

      expect(console.error).toHaveBeenCalledWith(
        'Failed to refresh processors after deletion:',
        error
      );
    });

    it('should handle missing deletedProcessorId', async () => {
      (loadProcessorsWhenReady as jest.Mock).mockResolvedValue(undefined);

      await handleProcessGroupDeleteRefresh(
        'parent-id',
        true,
        mockDispatch as any,
        mockSetProcessorsWithReposition,
        mockRepositionProcessorsSideBySide
      );

      // Should still refresh even without deletedProcessorId
      expect(loadProcessorsWhenReady).toHaveBeenCalled();
    });

    it('should handle missing setProcessorsWithReposition', async () => {
      (loadProcessorsWhenReady as jest.Mock).mockResolvedValue(undefined);

      await handleProcessGroupDeleteRefresh(
        'parent-id',
        true,
        mockDispatch as any,
        undefined,
        mockRepositionProcessorsSideBySide
      );

      // Should still call loadProcessorsWhenReady
      expect(loadProcessorsWhenReady).toHaveBeenCalled();
    });
  });
});

