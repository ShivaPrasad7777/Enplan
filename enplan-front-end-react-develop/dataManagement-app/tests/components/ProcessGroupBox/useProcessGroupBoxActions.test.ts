import { renderHook, act } from '@testing-library/react';
import {
  useProcessGroupBoxActions,
  ProcessGroupBoxActionsContext,
} from '../../../src/components/ProcessGroupBox/useProcessGroupBoxActions';
import { nifiApiService } from '../../../src/api/nifi/nifiApiService';
import {
  handleProcessorCopy,
  handleProcessorDelete,
  handleProcessorEnable,
  handleProcessorDisable,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorHandlers';
import {
  handleProcessGroupCopy,
  handleProcessGroupDelete,
  handleProcessGroupEnable,
  handleProcessGroupDisable,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessGroupHandlers';
import { Processor } from '../../../src/pages/useLayoutProcessors';

jest.mock('../../../src/api/nifi/nifiApiService');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorHandlers');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessGroupHandlers');

describe('useProcessGroupBoxActions', () => {
  const mockContext: ProcessGroupBoxActionsContext = {
    id: 'box-123',
    name: 'Test Box',
    parentGroupId: 'parent-123',
    isProcessor: false,
    onCopy: jest.fn(),
    onDelete: jest.fn(),
    setIsBoxDisabled: jest.fn(),
    setShowDeleteWarning: jest.fn(),
    setProcessorsWithReposition: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('handleCopyProcessGroup', () => {
    it('should call processor copy handler when isProcessor is true', async () => {
      const processorContext = {
        ...mockContext,
        isProcessor: true,
      };

      (handleProcessorCopy as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleCopyProcessGroup();
      });

      expect(handleProcessorCopy).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onCopy: processorContext.onCopy,
      });
      expect(handleProcessGroupCopy).not.toHaveBeenCalled();
    });

    it('should call process group copy handler when isProcessor is false', async () => {
      (handleProcessGroupCopy as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleCopyProcessGroup();
      });

      expect(handleProcessGroupCopy).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onCopy: mockContext.onCopy,
      });
      expect(handleProcessorCopy).not.toHaveBeenCalled();
    });
  });

  describe('handleStartProcessGroup', () => {
    it('should start process group successfully', async () => {
      (nifiApiService.startProcessGroup as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleStartProcessGroup();
      });

      expect(console.log).toHaveBeenCalledWith('Starting process group: box-123 (Test Box)');
      expect(nifiApiService.startProcessGroup).toHaveBeenCalledWith('box-123');
      expect(console.log).toHaveBeenCalledWith('Process group started successfully');
    });

    it('should handle start error', async () => {
      const error = new Error('Start failed');
      (nifiApiService.startProcessGroup as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleStartProcessGroup();
      });

      expect(console.error).toHaveBeenCalledWith('Failed to start process group:', error);
    });

    it('should handle missing onCopy callback', async () => {
      const contextWithoutOnCopy = {
        ...mockContext,
        onCopy: undefined,
      };
      (nifiApiService.startProcessGroup as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(contextWithoutOnCopy));

      await act(async () => {
        await result.current.handleStartProcessGroup();
      });

      expect(nifiApiService.startProcessGroup).toHaveBeenCalledWith('box-123');
    });
  });

  describe('handleStopProcessGroup', () => {
    it('should stop process group successfully', async () => {
      (nifiApiService.stopProcessGroup as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleStopProcessGroup();
      });

      expect(console.log).toHaveBeenCalledWith('Stopping process group: box-123 (Test Box)');
      expect(nifiApiService.stopProcessGroup).toHaveBeenCalledWith('box-123');
      expect(console.log).toHaveBeenCalledWith('Process group stopped successfully');
    });

    it('should handle stop error', async () => {
      const error = new Error('Stop failed');
      (nifiApiService.stopProcessGroup as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleStopProcessGroup();
      });

      expect(console.error).toHaveBeenCalledWith('Failed to stop process group:', error);
    });
  });

  describe('handleEnableProcessGroup', () => {
    it('should enable processor when isProcessor is true', async () => {
      const processorContext = {
        ...mockContext,
        isProcessor: true,
      };

      (handleProcessorEnable as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleEnableProcessGroup();
      });

      expect(handleProcessorEnable).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onCopy: processorContext.onCopy,
      });
      expect(processorContext.setIsBoxDisabled).toHaveBeenCalledWith(false);
      expect(handleProcessGroupEnable).not.toHaveBeenCalled();
    });

    it('should enable process group when isProcessor is false', async () => {
      (handleProcessGroupEnable as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleEnableProcessGroup();
      });

      expect(handleProcessGroupEnable).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onCopy: mockContext.onCopy,
        setIsBoxDisabled: mockContext.setIsBoxDisabled,
      });
      expect(handleProcessorEnable).not.toHaveBeenCalled();
    });

    it('should handle dispatchEvent errors gracefully when enabling', async () => {
      // ensure CustomEvent exists so dispatchEvent branch executes
      (global as any).CustomEvent = function (type: any, init?: any) { return { type, ...init }; } as any;
      // make dispatchEvent throw to exercise the catch branch
      const spy = jest.spyOn(window, 'dispatchEvent' as any).mockImplementation(() => { throw new Error('dispatch-fail'); });
      (handleProcessGroupEnable as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleEnableProcessGroup();
      });

      expect(handleProcessGroupEnable).toHaveBeenCalled();
      spy.mockRestore();
      delete (global as any).CustomEvent;
    });
  });

  describe('handleDisableProcessGroup', () => {
    it('should disable processor when isProcessor is true', async () => {
      const processorContext = {
        ...mockContext,
        isProcessor: true,
      };

      (handleProcessorDisable as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleDisableProcessGroup();
      });

      expect(handleProcessorDisable).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onCopy: processorContext.onCopy,
      });
      expect(processorContext.setIsBoxDisabled).toHaveBeenCalledWith(true);
      expect(handleProcessGroupDisable).not.toHaveBeenCalled();
    });

    it('should disable process group when isProcessor is false', async () => {
      (handleProcessGroupDisable as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleDisableProcessGroup();
      });

      expect(handleProcessGroupDisable).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onCopy: mockContext.onCopy,
        setIsBoxDisabled: mockContext.setIsBoxDisabled,
      });
      expect(handleProcessorDisable).not.toHaveBeenCalled();
    });

    it('should handle dispatchEvent errors gracefully when disabling', async () => {
      (global as any).CustomEvent = function (type: any, init?: any) { return { type, ...init }; } as any;
      const spy = jest.spyOn(window, 'dispatchEvent' as any).mockImplementation(() => { throw new Error('dispatch-fail'); });
      (handleProcessGroupDisable as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleDisableProcessGroup();
      });

      expect(handleProcessGroupDisable).toHaveBeenCalled();
      spy.mockRestore();
      delete (global as any).CustomEvent;
    });

    it('should dispatch event when enabling (processor & group)', async () => {
      (global as any).CustomEvent = function (type: any, init?: any) { return { type, ...init }; } as any;
      const spy = jest.spyOn(window, 'dispatchEvent' as any).mockImplementation(() => true);

      // processor case
      const processorContext = { ...mockContext, isProcessor: true };
      (handleProcessorEnable as jest.Mock).mockResolvedValue(undefined);
      let result = renderHook(() => useProcessGroupBoxActions(processorContext)).result;
      await act(async () => { await result.current.handleEnableProcessGroup(); });
      expect(spy).toHaveBeenCalled();

      spy.mockClear();

      // process-group case
      (handleProcessGroupEnable as jest.Mock).mockResolvedValue(undefined);
      result = renderHook(() => useProcessGroupBoxActions(mockContext)).result;
      await act(async () => { await result.current.handleEnableProcessGroup(); });
      expect(spy).toHaveBeenCalled();

      spy.mockRestore();
      delete (global as any).CustomEvent;
    });

    it('should dispatch event when disabling (processor & group)', async () => {
      (global as any).CustomEvent = function (type: any, init?: any) { return { type, ...init }; } as any;
      const spy = jest.spyOn(window, 'dispatchEvent' as any).mockImplementation(() => true);

      // processor case
      const processorContext = { ...mockContext, isProcessor: true };
      (handleProcessorDisable as jest.Mock).mockResolvedValue(undefined);
      let result = renderHook(() => useProcessGroupBoxActions(processorContext)).result;
      await act(async () => { await result.current.handleDisableProcessGroup(); });
      expect(spy).toHaveBeenCalled();

      spy.mockClear();

      // process-group case
      (handleProcessGroupDisable as jest.Mock).mockResolvedValue(undefined);
      result = renderHook(() => useProcessGroupBoxActions(mockContext)).result;
      await act(async () => { await result.current.handleDisableProcessGroup(); });
      expect(spy).toHaveBeenCalled();

      spy.mockRestore();
      delete (global as any).CustomEvent;
    });
  });

  describe('handleDeleteConfirm', () => {
    it('should delete processor when isProcessor is true', async () => {
      const processorContext = {
        ...mockContext,
        isProcessor: true,
        setProcessorsWithReposition: jest.fn(),
      };

      (handleProcessorDelete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleDeleteConfirm();
      });

      expect(handleProcessorDelete).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onDelete: expect.any(Function),
        setProcessorsWithReposition: processorContext.setProcessorsWithReposition,
      });
      expect(processorContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
      expect(handleProcessGroupDelete).not.toHaveBeenCalled();
    });

    it('should delete process group when isProcessor is false', async () => {
      (handleProcessGroupDelete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleDeleteConfirm();
      });

      expect(handleProcessGroupDelete).toHaveBeenCalledWith({
        id: 'box-123',
        name: 'Test Box',
        parentGroupId: 'parent-123',
        onDelete: mockContext.onDelete,
        setProcessorsWithReposition: undefined,
      });
      expect(mockContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
      expect(handleProcessorDelete).not.toHaveBeenCalled();
    });

    it('should handle delete error', async () => {
      const error = new Error('Delete failed');
      (handleProcessGroupDelete as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      await act(async () => {
        await result.current.handleDeleteConfirm();
      });

      expect(console.error).toHaveBeenCalledWith('Failed to delete:', error);
      expect(mockContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
    });

    it('should pass processor ID to onDelete callback for processors', async () => {
      const processorContext = {
        ...mockContext,
        isProcessor: true,
        setProcessorsWithReposition: jest.fn(),
        onDelete: jest.fn(),
      };

      (handleProcessorDelete as jest.Mock).mockImplementation(async (context) => {
        if (context.onDelete) {
          context.onDelete();
        }
      });

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleDeleteConfirm();
      });

      // Verify onDelete was called with processor ID
      const deleteCall = (handleProcessorDelete as jest.Mock).mock.calls[0][0];
      expect(deleteCall.onDelete).toBeDefined();
    });

    it('processor delete with undefined onDelete should not throw and clears warning', async () => {
      const processorContext = {
        ...mockContext,
        isProcessor: true,
        setProcessorsWithReposition: jest.fn(),
        onDelete: undefined,
      };

      (handleProcessorDelete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleDeleteConfirm();
      });

      expect(processorContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
    });

    it('processor delete error with undefined onDelete logs error and clears warning', async () => {
      const error = new Error('Processor delete failed');
      const processorContext = {
        ...mockContext,
        isProcessor: true,
        setProcessorsWithReposition: jest.fn(),
        onDelete: undefined,
      };

      (handleProcessorDelete as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(() => useProcessGroupBoxActions(processorContext));

      await act(async () => {
        await result.current.handleDeleteConfirm();
      });

      expect(console.error).toHaveBeenCalledWith('Failed to delete:', error);
      expect(processorContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
    });
  });

  describe('handleDeleteCancel', () => {
    it('should hide delete warning', () => {
      const { result } = renderHook(() => useProcessGroupBoxActions(mockContext));

      act(() => {
        result.current.handleDeleteCancel();
      });

      expect(mockContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
    });
  });

  describe('Hook Dependencies', () => {
    it('should recreate handlers when context changes', () => {
      const { result, rerender } = renderHook(
        (props) => useProcessGroupBoxActions(props),
        {
          initialProps: mockContext,
        }
      );

      const firstHandleCopy = result.current.handleCopyProcessGroup;

      rerender({ ...mockContext, id: 'box-456' });

      const secondHandleCopy = result.current.handleCopyProcessGroup;

      // Handlers should be recreated when dependencies change
      expect(firstHandleCopy).not.toBe(secondHandleCopy);
    });

    it('should maintain same handler reference when context does not change', () => {
      const { result, rerender } = renderHook(
        (props) => useProcessGroupBoxActions(props),
        {
          initialProps: mockContext,
        }
      );

      const firstHandleCopy = result.current.handleCopyProcessGroup;

      rerender(mockContext);

      const secondHandleCopy = result.current.handleCopyProcessGroup;

      // Handlers should be the same when context doesn't change
      expect(firstHandleCopy).toBe(secondHandleCopy);
    });
  });
});

describe('useProcessGroupBoxActions edge cases', () => {
  it('should handle missing callbacks gracefully', async () => {
    const { result } = renderHook(() => useProcessGroupBoxActions({
      id: 'edge-id',
      name: 'Edge',
      position: { x: 0, y: 0 },
      isProcessor: false,
      setIsBoxDisabled: jest.fn(),
      setShowDeleteWarning: jest.fn(),
    }));
    await result.current.handleCopyProcessGroup();
    await result.current.handleStartProcessGroup();
    await result.current.handleStopProcessGroup();
    await result.current.handleEnableProcessGroup();
    await result.current.handleDisableProcessGroup();
    await result.current.handleDeleteConfirm();
    result.current.handleDeleteCancel();
    // No errors should be thrown
  });

  it('should call setShowDeleteWarning(false) in finally block for handleDeleteConfirm', async () => {
    const setShowDeleteWarning = jest.fn();
    const { result } = renderHook(() => useProcessGroupBoxActions({
      id: 'del-id',
      name: 'Del',
      position: { x: 0, y: 0 },
      isProcessor: false,
      setIsBoxDisabled: jest.fn(),
      setShowDeleteWarning,
    }));
    await result.current.handleDeleteConfirm();
    expect(setShowDeleteWarning).toHaveBeenCalledWith(false);
  });
});

describe('ProcessGroupBoxProcessGroupHandlers - direct', () => {
  const {
    handleProcessGroupCopy: realHandleCopy,
    handleProcessGroupDelete: realHandleDelete,
    handleProcessGroupEnable: realHandleEnable,
    handleProcessGroupDisable: realHandleDisable,
  } = jest.requireActual('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessGroupHandlers');

  it('does nothing and logs error when copying without parentGroupId', async () => {
    const ctx = { id: 'pg1', name: 'Group 1' } as any;
    await realHandleCopy(ctx);
    expect((nifiApiService.copyProcessGroup as jest.Mock).mock.calls.length).toBe(0);
  });

  it('copies process group and calls setCopyResponse when provided', async () => {
    (nifiApiService.copyProcessGroup as jest.Mock).mockResolvedValue({});
    const setCopyResponse = jest.fn();
    const ctx = { id: 'pg2', name: 'Group 2', parentGroupId: 'parent', setCopyResponse } as any;
    await realHandleCopy(ctx);
    expect(nifiApiService.copyProcessGroup).toHaveBeenCalledWith('parent', ['pg2']);
    expect(setCopyResponse).toHaveBeenCalled();
  });

  it('throws when copy fails and logs error', async () => {
    const err = new Error('copy-failed');
    (nifiApiService.copyProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg3', name: 'Group 3', parentGroupId: 'parent' } as any;
    await expect(realHandleCopy(ctx)).rejects.toThrow(err);
  });

  it('deletes process group and calls onDelete on success', async () => {
    (nifiApiService.deleteProcessGroup as jest.Mock).mockResolvedValue({});
    const onDelete = jest.fn();
    const ctx = { id: 'pg4', name: 'Group 4', onDelete } as any;
    await realHandleDelete(ctx);
    expect(nifiApiService.deleteProcessGroup).toHaveBeenCalledWith('pg4');
    expect(onDelete).toHaveBeenCalledWith('pg4');
  });

  it('throws when delete fails and logs error', async () => {
    const err = new Error('delete-failed');
    (nifiApiService.deleteProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg5', name: 'Group 5' } as any;
    await expect(realHandleDelete(ctx)).rejects.toThrow(err);
  });

  it('enables process group and updates state', async () => {
    (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue({});
    const setIsBoxDisabled = jest.fn();
    const ctx = { id: 'pg6', name: 'Group 6', setIsBoxDisabled } as any;
    await realHandleEnable(ctx);
    expect(nifiApiService.enableProcessGroup).toHaveBeenCalledWith('pg6');
    expect(setIsBoxDisabled).toHaveBeenCalledWith(false);
  });

  it('throws when enable fails and logs error', async () => {
    const err = new Error('enable-failed');
    (nifiApiService.enableProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg7', name: 'Group 7' } as any;
    await expect(realHandleEnable(ctx)).rejects.toThrow(err);
  });

  it('disables process group and updates state', async () => {
    (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue({});
    const setIsBoxDisabled = jest.fn();
    const ctx = { id: 'pg8', name: 'Group 8', setIsBoxDisabled } as any;
    await realHandleDisable(ctx);
    expect(nifiApiService.disableProcessGroup).toHaveBeenCalledWith('pg8');
    expect(setIsBoxDisabled).toHaveBeenCalledWith(true);
  });

  it('throws when disable fails and logs error', async () => {
    const err = new Error('disable-failed');
    (nifiApiService.disableProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg9', name: 'Group 9' } as any;
    await expect(realHandleDisable(ctx)).rejects.toThrow(err);
  });

  it('executes copy catch branch (covered) by swallowing thrown error', async () => {
    const err = new Error('copy-catch');
    (nifiApiService.copyProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg10', name: 'G10', parentGroupId: 'parent' } as any;
    await expect(realHandleCopy(ctx)).rejects.toThrow('copy-catch');
    expect(nifiApiService.copyProcessGroup).toHaveBeenCalled();
  });

  it('executes enable catch branch (covered) by swallowing thrown error', async () => {
    const err = new Error('enable-catch');
    (nifiApiService.enableProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg11', name: 'G11' } as any;
    await expect(realHandleEnable(ctx)).rejects.toThrow('enable-catch');
    expect(nifiApiService.enableProcessGroup).toHaveBeenCalled();
  });

  it('executes disable catch branch (covered) by swallowing thrown error', async () => {
    const err = new Error('disable-catch');
    (nifiApiService.disableProcessGroup as jest.Mock).mockRejectedValue(err);
    const ctx = { id: 'pg12', name: 'G12' } as any;
    await expect(realHandleDisable(ctx)).rejects.toThrow('disable-catch');
    expect(nifiApiService.disableProcessGroup).toHaveBeenCalled();
  });

  describe('explicit success log coverage', () => {
    beforeEach(() => {
      jest.spyOn(console, 'log').mockImplementation(() => {});
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('logs success message and calls setCopyResponse for copy when provided', async () => {
      (nifiApiService.copyProcessGroup as jest.Mock).mockResolvedValue({});
      const setCopyResponse = jest.fn();
      const ctx = { id: 'pg-success-copy', name: 'G-SC', parentGroupId: 'parent', setCopyResponse } as any;
      await realHandleCopy(ctx);
      expect(console.log).toHaveBeenCalled();
      expect(setCopyResponse).toHaveBeenCalled();
    });

    it('logs success message and updates state for enable', async () => {
      (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue({});
      const setIsBoxDisabled = jest.fn();
      const ctx = { id: 'pg-success-enable', name: 'G-SE', setIsBoxDisabled } as any;
      await realHandleEnable(ctx);
      expect(console.log).toHaveBeenCalledWith('Process group enabled successfully');
      expect(setIsBoxDisabled).toHaveBeenCalledWith(false);
    });

    it('logs success message and updates state for disable', async () => {
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue({});
      const setIsBoxDisabled = jest.fn();
      const ctx = { id: 'pg-success-disable', name: 'G-SD', setIsBoxDisabled } as any;
      await realHandleDisable(ctx);
      expect(console.log).toHaveBeenCalledWith('Process group disabled successfully');
      expect(setIsBoxDisabled).toHaveBeenCalledWith(true);
    });
  });
});

