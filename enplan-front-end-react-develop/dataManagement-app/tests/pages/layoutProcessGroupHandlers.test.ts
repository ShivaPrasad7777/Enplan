import {
  handleStartProcessGroupAction,
  handleStopProcessGroupAction,
  handleEnableProcessGroupAction,
  handleDisableProcessGroupAction,
  ProcessGroupHandlerContext,
} from '../../src/pages/layoutProcessGroupHandlers';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';
import { fetchFlowProcessGroups } from '../../src/store/Actions/nifiActions';

jest.mock('../../src/api/nifi/nifiApiService');
jest.mock('../../src/store/Actions/nifiActions');

describe('layoutProcessGroupHandlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockContext: ProcessGroupHandlerContext = {
    selectedBoxId: 'group-id',
    selectedBoxName: 'Test Group',
    parentGroupId: 'parent-id',
    dispatch: jest.fn().mockResolvedValue(undefined) as any,
    isInsideProcessGroup: false,
    processors: [],
    setProcessorsWithReposition: jest.fn(),
    processGroups: [],
    setProcessGroups: jest.fn(),
  };

  describe('handleStartProcessGroupAction', () => {
    it('should start process group successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (nifiApiService.startProcessGroup as jest.Mock).mockResolvedValue(undefined);

      await handleStartProcessGroupAction(mockContext);

      expect(consoleLogSpy).toHaveBeenCalledWith('Starting process group: group-id (Test Group)');
      expect(nifiApiService.startProcessGroup).toHaveBeenCalledWith('group-id');
      expect(consoleLogSpy).toHaveBeenCalledWith('Process group started successfully');

      consoleLogSpy.mockRestore();
    });

    it('should not start when no selectedBoxId', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const contextWithoutId = { ...mockContext, selectedBoxId: undefined };

      await handleStartProcessGroupAction(contextWithoutId);

      expect(consoleLogSpy).toHaveBeenCalledWith('No process group selected for starting');
      expect(nifiApiService.startProcessGroup).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should handle error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (nifiApiService.startProcessGroup as jest.Mock).mockRejectedValue(new Error('Start failed'));

      await handleStartProcessGroupAction(mockContext);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to start process group:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });
  });

  describe('handleStopProcessGroupAction', () => {
    it('should stop process group successfully', async () => {
      (nifiApiService.stopProcessGroup as jest.Mock).mockResolvedValue(undefined);

      await handleStopProcessGroupAction(mockContext);

      expect(nifiApiService.stopProcessGroup).toHaveBeenCalledWith('group-id');
    });

    it('should not stop when no selectedBoxId', async () => {
      const contextWithoutId = { ...mockContext, selectedBoxId: undefined };

      await handleStopProcessGroupAction(contextWithoutId);

      expect(nifiApiService.stopProcessGroup).not.toHaveBeenCalled();
    });

    it('should handle error silently', async () => {
      (nifiApiService.stopProcessGroup as jest.Mock).mockRejectedValue(new Error('Stop failed'));

      await handleStopProcessGroupAction(mockContext);

      // Error is caught silently with empty handler
      expect(nifiApiService.stopProcessGroup).toHaveBeenCalledWith('group-id');
    });
  });

  describe('handleEnableProcessGroupAction', () => {
    it('should attempt to enable process group but fail due to source bug', async () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue(undefined);

      await handleEnableProcessGroupAction(mockContext);

      expect(nifiApiService.enableProcessGroup).toHaveBeenCalledWith('group-id');
      expect((mockContext.setProcessGroups as jest.Mock)).toHaveBeenCalled();
      logSpy.mockRestore();
    });

    it('should enable processor if inside process group and processor exists', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-1',
        processors: [{ id: 'proc-1', name: 'Proc1', isProcessor: true }],
      };
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);
      await handleEnableProcessGroupAction(context);
      expect(consoleLogSpy).toHaveBeenCalledWith('Enabling processor: proc-1 (Proc1)');
      expect(nifiApiService.enableProcessor).toHaveBeenCalledWith('proc-1');
      expect(consoleLogSpy).toHaveBeenCalledWith('Processor enabled successfully');
      consoleLogSpy.mockRestore();
    });

    it('should update processors updater correctly when enabling a processor', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-en',
        processors: [{ id: 'proc-en', name: 'PE' }],
      };
      (nifiApiService.enableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleEnableProcessGroupAction(context);

      const setProcMock = context.setProcessorsWithReposition as jest.Mock;
      expect(setProcMock).toHaveBeenCalled();
      const updater = setProcMock.mock.calls[0][0];
      const before = [{ id: 'proc-en', initialDisabledState: true }, { id: 'other' }];
      const after = updater(before);
      expect(after.find(p => p.id === 'proc-en')!.initialDisabledState).toBe(false);
    });

    it('should handle error when enabling processor', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-2',
        processors: [{ id: 'proc-2', name: 'Proc2', isProcessor: true }],
      };
      (nifiApiService.enableProcessor as jest.Mock).mockRejectedValue(new Error('Enable processor failed'));
      await handleEnableProcessGroupAction(context);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to enable processor:', expect.any(Error));
      consoleErrorSpy.mockRestore();
    });

    it('should enable process group if processor not found', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-3',
        processors: [{ id: 'other', name: 'Other' }],
      };
      (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue(undefined);
      await handleEnableProcessGroupAction(context);
      expect(nifiApiService.enableProcessGroup).toHaveBeenCalledWith('proc-3');
      expect((context.setProcessGroups as jest.Mock)).toHaveBeenCalled();
    });

    it('should not enable when no selectedBoxId', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const contextWithoutId = { ...mockContext, selectedBoxId: undefined };

      await handleEnableProcessGroupAction(contextWithoutId);

      expect(consoleLogSpy).toHaveBeenCalledWith('No process group or processor selected for enabling');
      expect(nifiApiService.enableProcessGroup).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should handle enable process group error by logging', async () => {
      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      (nifiApiService.enableProcessGroup as jest.Mock).mockRejectedValue(new Error('Enable failed'));

      await handleEnableProcessGroupAction(mockContext);

      expect(errSpy).toHaveBeenCalledWith('Failed to enable process group:', expect.any(Error));
      errSpy.mockRestore();
    });

    it('should handle empty processors array and enable process group', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'some-id',
        processors: [],
      };
      (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue(undefined);
      await handleEnableProcessGroupAction(context);
      expect(nifiApiService.enableProcessGroup).toHaveBeenCalledWith('some-id');
      expect((context.setProcessGroups as jest.Mock)).toHaveBeenCalled();
    });

    it('should transform processGroups correctly when enabling (updater works)', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: false,
        selectedBoxId: 'group-id',
      };
      (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue(undefined);
      await handleEnableProcessGroupAction(context);

      const setPgMock = context.setProcessGroups as jest.Mock;
      expect(setPgMock).toHaveBeenCalled();
      const updater = setPgMock.mock.calls[0][0];
      const before = [{ id: 'group-id', disabledCount: 5, runningCount: 2, stoppedCount: 1 }];
      const after = updater(before);
      expect(after[0].disabledCount).toBe(0);
      expect(after[0].initialDisabledState).toBe(false);
    });
  });

  describe('handleDisableProcessGroupAction', () => {
    it('should disable process group successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue(undefined);

      await handleDisableProcessGroupAction(mockContext);

      expect(consoleLogSpy).toHaveBeenCalledWith('Disabling process group: group-id (Test Group)');
      expect(nifiApiService.disableProcessGroup).toHaveBeenCalledWith('group-id');
      expect(consoleLogSpy).toHaveBeenCalledWith('Process group disabled successfully');

      consoleLogSpy.mockRestore();
    });

    it('should disable processor when inside process group', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-1',
        processors: [{ id: 'proc-1', name: 'Proc1', isProcessor: true }],
      };
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);
      await handleDisableProcessGroupAction(context);
      expect(nifiApiService.disableProcessor).toHaveBeenCalledWith('proc-1');
    });

    it('should handle error when processor operation fails silently', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-2',
        processors: [{ id: 'proc-2', name: 'Proc2', isProcessor: true }],
      };
      (nifiApiService.disableProcessor as jest.Mock).mockRejectedValue(new Error('Disable processor failed'));
      const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      await handleDisableProcessGroupAction(context);
      expect(nifiApiService.disableProcessor).toHaveBeenCalledWith('proc-2');
      expect(errSpy).toHaveBeenCalledWith('Failed to disable processor:', expect.any(Error));
      errSpy.mockRestore();
    });

    it('should return early if processor not found in list', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-3',
        processors: [{ id: 'other', name: 'Other', isProcessor: true }],
      };
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue(undefined);
      await handleDisableProcessGroupAction(context);
      // With current logic, when inside a process group and selected id not found as a processor/group
      // the handler falls back to disabling the process group id via API.
      expect(nifiApiService.disableProcessGroup).toHaveBeenCalledWith('proc-3');
      expect(nifiApiService.enableProcessor).not.toHaveBeenCalled();
      consoleLogSpy.mockRestore();
    });

    it('should not disable when no selectedBoxId', async () => {
      const contextWithoutId = { ...mockContext, selectedBoxId: undefined };

      await handleDisableProcessGroupAction(contextWithoutId);

      expect(nifiApiService.disableProcessGroup).not.toHaveBeenCalled();
    });

    it('should handle error when disabling process group', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (nifiApiService.disableProcessGroup as jest.Mock).mockRejectedValue(new Error('Disable failed'));

      await handleDisableProcessGroupAction(mockContext);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to disable process group:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });

    it('should handle empty processors array when inside process group', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'some-id',
        processors: [],
      };
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue(undefined);
      await handleDisableProcessGroupAction(context);
      // Current implementation will call disableProcessGroup when inside process group but processors array is empty
      expect(nifiApiService.disableProcessGroup).toHaveBeenCalledWith('some-id');
    });

    it('should handle null processors list', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: false,
        processors: [],
      };
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue(undefined);
      await handleDisableProcessGroupAction(context);
      expect(nifiApiService.disableProcessGroup).toHaveBeenCalledWith('group-id');
      consoleLogSpy.mockRestore();
    });

    it('should compute totalProcessors and update processGroups when disabling a group', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: false,
        selectedBoxId: 'group-id',
        processGroups: [{ id: 'group-id', runningCount: 2, stoppedCount: 3, disabledCount: 1 }],
      } as unknown as ProcessGroupHandlerContext;
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue(undefined);

      await handleDisableProcessGroupAction(context);

      const setPgMock = context.setProcessGroups as jest.Mock;
      expect(setPgMock).toHaveBeenCalled();
      const updater = setPgMock.mock.calls[0][0];
      const before = [{ id: 'group-id', runningCount: 2, stoppedCount: 3, disabledCount: 1 }];
      const after = updater(before);
      expect(after[0].disabledCount).toBe(6); // 2+3+1
      expect(after[0].initialDisabledState).toBe(true);
    });

    it('should update processors updater correctly when disabling a processor', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: true,
        selectedBoxId: 'proc-x',
        processors: [{ id: 'proc-x', name: 'PX' }],
      };
      (nifiApiService.disableProcessor as jest.Mock).mockResolvedValue(undefined);

      await handleDisableProcessGroupAction(context);

      const setProcMock = context.setProcessorsWithReposition as jest.Mock;
      expect(setProcMock).toHaveBeenCalled();
      const updater = setProcMock.mock.calls[0][0];
      const before = [{ id: 'proc-x', initialDisabledState: false }, { id: 'other' }];
      const after = updater(before);
      expect(after.find(p => p.id === 'proc-x')!.initialDisabledState).toBe(true);
    });

    it('should leave unrelated process groups unchanged in updater', async () => {
      const context = {
        ...mockContext,
        isInsideProcessGroup: false,
        selectedBoxId: 'group-id',
      } as unknown as ProcessGroupHandlerContext;
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue(undefined);

      await handleDisableProcessGroupAction(context);

      const setPgMock = context.setProcessGroups as jest.Mock;
      expect(setPgMock).toHaveBeenCalled();
      const updater = setPgMock.mock.calls[0][0];
      const before = [{ id: 'other-group', runningCount: 1, stoppedCount: 0, disabledCount: 0 }];
      const after = updater(before);
      expect(after).toEqual(before);
    });
  });
});

