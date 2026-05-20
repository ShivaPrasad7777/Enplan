import {
  handleProcessorCopy,
  handleProcessorDelete,
  handleProcessorEnable,
  handleProcessorDisable,
  ProcessorHandlerContext,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorHandlers';
import { nifiApiService } from '../../../src/api/nifi/nifiApiService';
import { Processor } from '../../../src/pages/useLayoutProcessors';

jest.mock('../../../src/api/nifi/nifiApiService');

describe('ProcessGroupBoxProcessorHandlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('handleProcessorCopy', () => {
    it('should error when parentGroupId missing', async () => {
      const context: ProcessorHandlerContext = {
        id: 'processor-123',
        name: 'Test Processor',
      };

      await handleProcessorCopy(context);

      expect(console.error).toHaveBeenCalledWith(
        '[COPY] Parent group ID is required for processor copy operation'
      );
    });

    it('should call copy API and setCopyResponse when provided', async () => {
      const mockSetCopyResponse = jest.fn();
      const mockResponse = { copied: true };
      (nifiApiService.copyProcessor as jest.Mock).mockResolvedValue(mockResponse);

      const context: ProcessorHandlerContext = {
        id: 'processor-123',
        name: 'Test Processor',
        parentGroupId: 'parent-group-123',
        position: { x: 5, y: 6 },
        setCopyResponse: mockSetCopyResponse,
      };

      await handleProcessorCopy(context);

      expect(nifiApiService.copyProcessor).toHaveBeenCalledWith('parent-group-123', ['processor-123']);
      expect(mockSetCopyResponse).toHaveBeenCalledWith({ response: mockResponse, position: { x: 5, y: 6 } });
    });

    it('should rethrow when copy API fails', async () => {
      const err = new Error('copy failed');
      (nifiApiService.copyProcessor as jest.Mock).mockRejectedValue(err);

      const context: ProcessorHandlerContext = {
        id: 'processor-123',
        name: 'Test Processor',
        parentGroupId: 'parent-group-123',
        setCopyResponse: jest.fn(),
      };

      await expect(handleProcessorCopy(context)).rejects.toThrow(err);
      expect(console.error).toHaveBeenCalledWith('[COPY] Failed to copy processor:', err);
    });

    it('should call copy API and log when setCopyResponse missing', async () => {
      const mockResponse = { copied: true };
      (nifiApiService.copyProcessor as jest.Mock).mockResolvedValue(mockResponse);

      const context: ProcessorHandlerContext = {
        id: 'processor-456',
        name: 'Test Processor 2',
        parentGroupId: 'parent-group-456',
        // no setCopyResponse provided -> should hit the "not available" branch
      };

      await handleProcessorCopy(context);

      expect(nifiApiService.copyProcessor).toHaveBeenCalledWith('parent-group-456', ['processor-456']);
      expect(console.error).toHaveBeenCalledWith('[COPY] setCopyResponse is NOT available!');
    });

    it('should call setCopyResponse with default position when position is missing', async () => {
      const mockSetCopyResponse = jest.fn();
      const mockResponse = { copied: true };
      (nifiApiService.copyProcessor as jest.Mock).mockResolvedValue(mockResponse);

      const context: ProcessorHandlerContext = {
        id: 'processor-789',
        name: 'Test Processor 3',
        parentGroupId: 'parent-group-789',
        setCopyResponse: mockSetCopyResponse,
        // position intentionally omitted to exercise default fallback
      };

      await handleProcessorCopy(context);

      expect(mockSetCopyResponse).toHaveBeenCalledWith({ response: mockResponse, position: { x: 0, y: 0 } });
    });
  });

  describe('handleProcessorDelete', () => {
    const mockContext: ProcessorHandlerContext = {
      id: 'processor-123',
      name: 'Test Processor',
      onDelete: jest.fn(),
      setProcessorsWithReposition: jest.fn((updater) => {
        const prev: Processor[] = [
          {
            id: 'processor-123',
            name: 'Test Processor',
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
        ];
        return updater(prev);
      }),
    };

    it('should delete processor and update state', async () => {
      (nifiApiService.deleteProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDelete(mockContext);

      expect(console.log).toHaveBeenCalledWith(
        'Deleting processor: processor-123 (Test Processor)'
      );
      expect(mockContext.setProcessorsWithReposition).toHaveBeenCalled();
      expect(nifiApiService.deleteProcessor).toHaveBeenCalledWith('processor-123');
      expect(console.log).toHaveBeenCalledWith('Processor deleted successfully from server');
      expect(console.log).toHaveBeenCalledWith(`Removed processor processor-123 from state after server confirmation`);
      expect(mockContext.onDelete).toHaveBeenCalled();
    });

    it('should immediately remove processor from state before API call', async () => {
      (nifiApiService.deleteProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDelete(mockContext);

      // Verify setProcessorsWithReposition was called
      expect(mockContext.setProcessorsWithReposition).toHaveBeenCalled();
      const updaterCall = (mockContext.setProcessorsWithReposition as jest.Mock).mock
        .calls[0][0];
      const prevProcessors: Processor[] = [
        {
          id: 'processor-123',
          name: 'Test Processor',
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
      ];
      const result = updaterCall(prevProcessors);
      expect(result).toEqual([]);
    });

    it('should call onDelete callback after successful deletion', async () => {
      (nifiApiService.deleteProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDelete(mockContext);

      expect(mockContext.onDelete).toHaveBeenCalled();
    });

    it('should fallback to no-arg onDelete when onDelete throws during success', async () => {
      (nifiApiService.deleteProcessor as jest.Mock).mockResolvedValue(undefined);

      let calledWithoutArg = false;
      const throwingOnDelete = jest.fn((id?: string) => {
        if (typeof id !== 'undefined') throw new Error('callback expects no args');
        calledWithoutArg = true;
      });

      const contextWithThrowingOnDelete = {
        ...mockContext,
        onDelete: throwingOnDelete,
      };

      await handleProcessorDelete(contextWithThrowingOnDelete as ProcessorHandlerContext);

      // first call attempted with id and threw, second call without args should succeed
      expect(throwingOnDelete).toHaveBeenCalled();
      expect(calledWithoutArg).toBe(true);
    });

    it('should handle delete error and call onDelete for refresh', async () => {
      const error = new Error('Delete failed');
      (nifiApiService.deleteProcessor as jest.Mock).mockRejectedValue(error);

      await expect(handleProcessorDelete(mockContext)).rejects.toThrow(error);

      expect(console.error).toHaveBeenCalledWith('Failed to delete processor:', error);
      expect(mockContext.onDelete).toHaveBeenCalled();
    });

    it('should fallback to no-arg onDelete when onDelete throws during delete error', async () => {
      const error = new Error('Delete failed - hard');
      (nifiApiService.deleteProcessor as jest.Mock).mockRejectedValue(error);

      let calledWithoutArg = false;
      const throwingOnDelete = jest.fn((id?: string) => {
        if (typeof id !== 'undefined') throw new Error('callback expects no args');
        calledWithoutArg = true;
      });

      const contextWithThrowingOnDelete = {
        ...mockContext,
        onDelete: throwingOnDelete,
      };

      await expect(handleProcessorDelete(contextWithThrowingOnDelete as ProcessorHandlerContext)).rejects.toThrow(error);

      expect(console.error).toHaveBeenCalledWith('Failed to delete processor:', error);
      // ensure fallback no-arg invocation occurred
      expect(calledWithoutArg).toBe(true);
    });

    it('should handle missing setProcessorsWithReposition', async () => {
      const contextWithoutReposition = {
        ...mockContext,
        setProcessorsWithReposition: undefined,
      };
      (nifiApiService.deleteProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDelete(contextWithoutReposition);

      expect(nifiApiService.deleteProcessor).toHaveBeenCalledWith('processor-123');
      expect(mockContext.onDelete).toHaveBeenCalled();
    });

    it('should handle missing onDelete callback', async () => {
      const contextWithoutOnDelete = {
        ...mockContext,
        onDelete: undefined,
      };
      (nifiApiService.deleteProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDelete(contextWithoutOnDelete);

      expect(nifiApiService.deleteProcessor).toHaveBeenCalledWith('processor-123');
    });
  });

  describe('handleProcessorEnable', () => {
    const mockContext: ProcessorHandlerContext = {
      id: 'processor-123',
      name: 'Test Processor',
      onCopy: jest.fn(),
    };

    it('should enable processor successfully', async () => {
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorEnable(mockContext);

      expect(console.log).toHaveBeenCalledWith(
        'Enabling processor: processor-123 (Test Processor)'
      );
      expect(nifiApiService.enableProcessor).toHaveBeenCalledWith('processor-123');
      expect(console.log).toHaveBeenCalledWith('Processor enabled successfully');
    });

    it('should handle enable error', async () => {
      const error = new Error('Enable failed');
      (nifiApiService.enableProcessor as jest.Mock).mockRejectedValue(error);

      await expect(handleProcessorEnable(mockContext)).rejects.toThrow(error);

      expect(console.error).toHaveBeenCalledWith('Failed to enable processor:', error);
    });

    it('should handle missing onCopy callback', async () => {
      const contextWithoutOnCopy = {
        ...mockContext,
        onCopy: undefined,
      };
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorEnable(contextWithoutOnCopy);

      expect(nifiApiService.enableProcessor).toHaveBeenCalledWith('processor-123');
    });

    it('should handle context with parentGroupId', async () => {
      const contextWithParent = {
        ...mockContext,
        parentGroupId: 'parent-group-123',
      };
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorEnable(contextWithParent);

      expect(nifiApiService.enableProcessor).toHaveBeenCalledWith('processor-123');
    });

    it('should update processors and swallow dispatch errors when enabling', async () => {
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);

      // provide setProcessorsWithReposition and override window.dispatchEvent to throw
      const updaterMock = jest.fn((updater) => {
        const prev: Processor[] = [{ id: 'processor-123', name: 'Test Processor', position: { x: 0, y: 0 }, parameterContext: '', runningCount: 0, stoppedCount: 0, invalidCount: 0, disabledCount: 0, activeRemotePortCount: 0, inactiveRemotePortCount: 0, queued: '', input: '', read: '', written: '', output: '', upToDateCount: 0, locallyModifiedCount: 0, staleCount: 0, locallyModifiedAndStaleCount: 0, syncFailureCount: 0, initialDisabledState: true }];
        return updater(prev);
      });

      const originalDispatch = (window as any).dispatchEvent;
      const dispatchThrow = jest.fn(() => { throw new Error('dispatch failed'); });
      (window as any).dispatchEvent = dispatchThrow;

      const contextWithReposition = { id: 'processor-123', name: 'Test Processor', setProcessorsWithReposition: updaterMock } as ProcessorHandlerContext;

      await handleProcessorEnable(contextWithReposition);

      // mapping updater should be called and dispatchEvent should have been attempted
      expect(updaterMock).toHaveBeenCalled();
      expect(dispatchThrow).toHaveBeenCalled();

      // restore
      (window as any).dispatchEvent = originalDispatch;
    });

    it('should call the map false-branch when enabling for non-matching ids', async () => {
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);

      const updaterMock = jest.fn((updater) => {
        // prev has a different id so the ternary should take the false branch
        const prev: Processor[] = [{ id: 'different-id', name: 'Other', position: { x: 0, y: 0 }, parameterContext: '', runningCount: 0, stoppedCount: 0, invalidCount: 0, disabledCount: 0, activeRemotePortCount: 0, inactiveRemotePortCount: 0, queued: '', input: '', read: '', written: '', output: '', upToDateCount: 0, locallyModifiedCount: 0, staleCount: 0, locallyModifiedAndStaleCount: 0, syncFailureCount: 0, initialDisabledState: true }];
        return updater(prev);
      });

      const contextWithReposition = { id: 'processor-123', name: 'Test Processor', setProcessorsWithReposition: updaterMock } as ProcessorHandlerContext;

      await handleProcessorEnable(contextWithReposition);

      expect(updaterMock).toHaveBeenCalled();
    });

    it('should update processors and swallow dispatch errors when disabling', async () => {
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);

      const updaterMock = jest.fn((updater) => {
        const prev: Processor[] = [{ id: 'processor-123', name: 'Test Processor', position: { x: 0, y: 0 }, parameterContext: '', runningCount: 0, stoppedCount: 0, invalidCount: 0, disabledCount: 0, activeRemotePortCount: 0, inactiveRemotePortCount: 0, queued: '', input: '', read: '', written: '', output: '', upToDateCount: 0, locallyModifiedCount: 0, staleCount: 0, locallyModifiedAndStaleCount: 0, syncFailureCount: 0, initialDisabledState: false }];
        return updater(prev);
      });

      const originalDispatch = (window as any).dispatchEvent;
      const dispatchThrow = jest.fn(() => { throw new Error('dispatch failed'); });
      (window as any).dispatchEvent = dispatchThrow;

      const contextWithReposition = { id: 'processor-123', name: 'Test Processor', setProcessorsWithReposition: updaterMock } as ProcessorHandlerContext;

      await handleProcessorDisable(contextWithReposition);

      expect(updaterMock).toHaveBeenCalled();
      expect(dispatchThrow).toHaveBeenCalled();

      (window as any).dispatchEvent = originalDispatch;
    });

    it('should call the map false-branch when disabling for non-matching ids', async () => {
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);

      const updaterMock = jest.fn((updater) => {
        const prev: Processor[] = [{ id: 'different-id', name: 'Other', position: { x: 0, y: 0 }, parameterContext: '', runningCount: 0, stoppedCount: 0, invalidCount: 0, disabledCount: 0, activeRemotePortCount: 0, inactiveRemotePortCount: 0, queued: '', input: '', read: '', written: '', output: '', upToDateCount: 0, locallyModifiedCount: 0, staleCount: 0, locallyModifiedAndStaleCount: 0, syncFailureCount: 0, initialDisabledState: false }];
        return updater(prev);
      });

      const contextWithReposition = { id: 'processor-123', name: 'Test Processor', setProcessorsWithReposition: updaterMock } as ProcessorHandlerContext;

      await handleProcessorDisable(contextWithReposition);

      expect(updaterMock).toHaveBeenCalled();
    });
  });

  describe('handleProcessorDisable', () => {
    const mockContext: ProcessorHandlerContext = {
      id: 'processor-123',
      name: 'Test Processor',
      onCopy: jest.fn(),
    };

    it('should disable processor successfully', async () => {
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDisable(mockContext);

      expect(console.log).toHaveBeenCalledWith(
        'Disabling processor: processor-123 (Test Processor)'
      );
      expect(nifiApiService.disableProcessor).toHaveBeenCalledWith('processor-123');
      expect(console.log).toHaveBeenCalledWith('Processor disabled successfully');
    });

    it('should handle disable error', async () => {
      const error = new Error('Disable failed');
      (nifiApiService.disableProcessor as jest.Mock).mockRejectedValue(error);

      await expect(handleProcessorDisable(mockContext)).rejects.toThrow(error);

      expect(console.error).toHaveBeenCalledWith('Failed to disable processor:', error);
    });

    it('should handle missing onCopy callback', async () => {
      const contextWithoutOnCopy = {
        ...mockContext,
        onCopy: undefined,
      };
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDisable(contextWithoutOnCopy);

      expect(nifiApiService.disableProcessor).toHaveBeenCalledWith('processor-123');
    });

    it('should handle context with parentGroupId', async () => {
      const contextWithParent = {
        ...mockContext,
        parentGroupId: 'parent-group-123',
      };
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorDisable(contextWithParent);

      expect(nifiApiService.disableProcessor).toHaveBeenCalledWith('processor-123');
    });
  });
});

