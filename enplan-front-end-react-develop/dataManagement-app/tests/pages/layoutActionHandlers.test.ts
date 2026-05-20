import {
  handleDeleteConfirmAction,
  handleCopyProcessGroupAction,
  handleToolbarActionWithContext,
  ProcessGroupActionContext,
  ToolbarActionContext,
} from '../../src/pages/layoutActionHandlers';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';
import { fetchFlowProcessGroups } from '../../src/store/Actions/nifiActions';
import { handleConfigurationActionHelper } from '../../src/pages/layoutComplexityHelpers';

jest.mock('../../src/api/nifi/nifiApiService');
jest.mock('../../src/store/Actions/nifiActions');
jest.mock('../../src/pages/layoutComplexityHelpers', () => ({
  handleConfigurationActionHelper: jest.fn(),
}));

describe('layoutActionHandlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleDeleteConfirmAction', () => {
    const mockContext: ProcessGroupActionContext = {
      selectedBoxId: 'test-id',
      selectedBoxName: 'Test Group',
      parentGroupId: 'parent-id',
      dispatch: jest.fn() as any,
      setSelectedBoxId: jest.fn(),
      setSelectedBoxName: jest.fn(),
      setShowDeleteWarning: jest.fn(),
      setCopyResponse: jest.fn(),
    };

    it('should delete process group and refresh list', async () => {
      (nifiApiService.deleteProcessGroup as jest.Mock).mockResolvedValue(undefined);

      // Provide local state updater to hit the branch that removes from local state (lines 39-40)
      const processGroups = [{ id: 'test-id', position: { x: 1, y: 2 } }, { id: 'other', position: { x: 3, y: 4 } }];
      const setProcessGroups = jest.fn();
      const contextWithLocal = { ...mockContext, processGroups, setProcessGroups };

      await handleDeleteConfirmAction(contextWithLocal as any);

      expect(nifiApiService.deleteProcessGroup).toHaveBeenCalledWith('test-id');
      expect(setProcessGroups).toHaveBeenCalledWith([{ id: 'other', position: { x: 3, y: 4 } }]);
      expect(mockContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
      expect(mockContext.setSelectedBoxId).toHaveBeenCalledWith(undefined);
    });

    it('should not delete when no selectedBoxId', async () => {
      const contextWithoutId = { ...mockContext, selectedBoxId: undefined };
      
      await handleDeleteConfirmAction(contextWithoutId);

      expect(nifiApiService.deleteProcessGroup).not.toHaveBeenCalled();
    });

    it('should handle delete error gracefully', async () => {
      (nifiApiService.deleteProcessGroup as jest.Mock).mockRejectedValue(new Error('Delete failed'));

      await handleDeleteConfirmAction(mockContext as any);

      // Implementation swallows the error but still runs finally block
      expect(mockContext.setShowDeleteWarning).toHaveBeenCalledWith(false);
    });

    it('should not refresh when parentGroupId is empty', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (nifiApiService.deleteProcessGroup as jest.Mock).mockResolvedValue(undefined);
      const contextWithoutParent = { ...mockContext, parentGroupId: '' };

      await handleDeleteConfirmAction(contextWithoutParent as any);

      expect(nifiApiService.deleteProcessGroup).toHaveBeenCalledWith('test-id');
      expect(mockContext.dispatch).not.toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('[DELETE] Deleting process group from toolbar: test-id (Test Group)');

      consoleLogSpy.mockRestore();
    });
  });

  describe('handleCopyProcessGroupAction', () => {
    const mockContext: ProcessGroupActionContext = {
      selectedBoxId: 'test-id',
      selectedBoxName: 'Test Group',
      parentGroupId: 'parent-id',
      dispatch: jest.fn() as any,
      setSelectedBoxId: jest.fn(),
      setSelectedBoxName: jest.fn(),
      setShowDeleteWarning: jest.fn(),
      setCopyResponse: jest.fn(),
    };

    it('should copy process group and refresh list', async () => {
      const mockResponse = { id: 'copy-id' };
      (nifiApiService.copyProcessGroup as jest.Mock).mockResolvedValue(mockResponse);
      await handleCopyProcessGroupAction(mockContext as any);

      expect(nifiApiService.copyProcessGroup).toHaveBeenCalledWith('parent-id', ['test-id']);
      expect(mockContext.setCopyResponse).toHaveBeenCalledWith({ response: mockResponse, position: { x: 0, y: 0 } });
    });

    it('should store copy response with actual process group position when available', async () => {
      const mockResponse = { id: 'copy-id' };
      (nifiApiService.copyProcessGroup as jest.Mock).mockResolvedValue(mockResponse);

      const processGroups = [{ id: 'test-id', position: { x: 5, y: 6 } }];
      const setCopyResponse = jest.fn();
      const contextWithGroups = { ...mockContext, processGroups, setCopyResponse };

      await handleCopyProcessGroupAction(contextWithGroups as any);

      expect(nifiApiService.copyProcessGroup).toHaveBeenCalledWith('parent-id', ['test-id']);
      expect(setCopyResponse).toHaveBeenCalledWith({ response: mockResponse, position: { x: 5, y: 6 } });
    });

    it('should not copy when no selectedBoxId', async () => {
      const contextWithoutId = { ...mockContext, selectedBoxId: undefined };

      await handleCopyProcessGroupAction(contextWithoutId as any);

      expect(nifiApiService.copyProcessGroup).not.toHaveBeenCalled();
    });

    it('should not copy when no parentGroupId', async () => {
      const contextWithoutParent = { ...mockContext, parentGroupId: '' };

      await handleCopyProcessGroupAction(contextWithoutParent as any);

      expect(nifiApiService.copyProcessGroup).not.toHaveBeenCalled();
    });

    it('should handle copy error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (nifiApiService.copyProcessGroup as jest.Mock).mockRejectedValue(new Error('Copy failed'));

      await handleCopyProcessGroupAction(mockContext as any);

      expect(consoleErrorSpy).toHaveBeenCalledWith('[COPY] Failed to copy process group:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });
  });

  describe('handleToolbarActionWithContext', () => {
    const mockContext: ToolbarActionContext = {
      isInsideProcessGroup: false,
      selectedBoxId: 'test-id',
      processors: [{ id: 'processor-id' }],
      isProcessGroupSelected: jest.fn().mockReturnValue(true),
      setTriggerConfigure: jest.fn(),
      handleViewChange: jest.fn(),
      handleDeleteAction: jest.fn(),
      handleCopyAction: jest.fn().mockResolvedValue(undefined),
      handlePasteProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleProcessGroupAction: jest.fn().mockResolvedValue(undefined),
      handleStartProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleStopProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleEnableProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleDisableProcessGroup: jest.fn().mockResolvedValue(undefined),
    };

    it('should handle delete action', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      await handleToolbarActionWithContext('delete', mockContext);

      expect(consoleLogSpy).toHaveBeenCalledWith('Layout: Toolbar action: delete');
      expect(mockContext.handleDeleteAction).toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should handle copy action', async () => {
      await handleToolbarActionWithContext('copy', mockContext);

      expect(mockContext.handleCopyAction).toHaveBeenCalled();
    });

    it('should handle paste action', async () => {
      await handleToolbarActionWithContext('paste', mockContext);

      expect(mockContext.handlePasteProcessGroup).toHaveBeenCalled();
    });

    it('should handle Start action', async () => {
      await handleToolbarActionWithContext('Start', mockContext);

      expect(mockContext.handleProcessGroupAction).toHaveBeenCalledWith(
        mockContext.handleStartProcessGroup,
        'starting'
      );
    });

    it('should handle Stop action', async () => {
      await handleToolbarActionWithContext('Stop', mockContext);

      expect(mockContext.handleProcessGroupAction).toHaveBeenCalledWith(
        mockContext.handleStopProcessGroup,
        'stopping'
      );
    });

    it('should handle Enable action', async () => {
      await handleToolbarActionWithContext('Enable', mockContext);

      expect(mockContext.handleProcessGroupAction).toHaveBeenCalledWith(
        mockContext.handleEnableProcessGroup,
        'enabling'
      );
    });

    it('should handle Disable action', async () => {
      await handleToolbarActionWithContext('Disable', mockContext);

      expect(mockContext.handleProcessGroupAction).toHaveBeenCalledWith(
        mockContext.handleDisableProcessGroup,
        'disabling'
      );
    });

    it('should handle configuration action', async () => {
      await handleToolbarActionWithContext('configuration', mockContext);

      expect(handleConfigurationActionHelper).toHaveBeenCalledWith(mockContext);
    });

    it('should not handle unknown action', async () => {
      await handleToolbarActionWithContext('unknown', mockContext);

      expect(mockContext.handleDeleteAction).not.toHaveBeenCalled();
      expect(mockContext.handleCopyAction).not.toHaveBeenCalled();
    });
  });
});

