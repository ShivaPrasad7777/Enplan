import { createProcessGroupHandlers } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxHandlers';
import { nifiApiService } from '../../../src/api/nifi/nifiApiService';

// Mock nifiApiService
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    copyProcessGroup: jest.fn(),
    startProcessGroup: jest.fn(),
    stopProcessGroup: jest.fn(),
    enableProcessGroup: jest.fn(),
    disableProcessGroup: jest.fn(),
    deleteProcessGroup: jest.fn(),
    copyProcessor: jest.fn(),
    deleteProcessor: jest.fn(),
  },
}));

describe('ProcessGroupBoxHandlers', () => {
  const mockSetIsBoxDisabled = jest.fn();
  const mockSetShowDeleteWarning = jest.fn();
  const mockOnCopy = jest.fn();
  const mockOnDelete = jest.fn();

  const defaultProps = {
    id: 'process-group-1',
    name: 'Test Process Group',
    parentGroupId: 'parent-group-1',
    setIsBoxDisabled: mockSetIsBoxDisabled,
    setShowDeleteWarning: mockSetShowDeleteWarning,
    onCopy: mockOnCopy,
    onDelete: mockOnDelete,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  describe('createProcessGroupHandlers', () => {
    it('should return all handler functions', () => {
      const handlers = createProcessGroupHandlers(defaultProps);

      expect(handlers).toHaveProperty('handleCopyProcessGroup');
      expect(handlers).toHaveProperty('handleStartProcessGroup');
      expect(handlers).toHaveProperty('handleStopProcessGroup');
      expect(handlers).toHaveProperty('handleEnableProcessGroup');
      expect(handlers).toHaveProperty('handleDisableProcessGroup');
      expect(handlers).toHaveProperty('handleDeleteConfirm');
      expect(handlers).toHaveProperty('handleDeleteCancel');
    });
  });

  describe('handleCopyProcessGroup', () => {
    it('should copy process group successfully', async () => {
      (nifiApiService.copyProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleCopyProcessGroup();

      expect(nifiApiService.copyProcessGroup).toHaveBeenCalledWith('parent-group-1', ['process-group-1']);
      expect(console.log).toHaveBeenCalledWith('Copying process group: process-group-1 (Test Process Group)');
      expect(console.log).toHaveBeenCalledWith('Process group copied successfully');
      expect(mockOnCopy).toHaveBeenCalled();
    });

    it('should handle copy error', async () => {
      const error = new Error('Copy failed');
      (nifiApiService.copyProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleCopyProcessGroup();

      expect(console.error).toHaveBeenCalledWith('Failed to copy process group:', error);
      expect(mockOnCopy).not.toHaveBeenCalled();
    });

    it('should not copy if parentGroupId is missing', async () => {
      const handlers = createProcessGroupHandlers({
        ...defaultProps,
        parentGroupId: undefined,
      });

      await handlers.handleCopyProcessGroup();

      expect(nifiApiService.copyProcessGroup).not.toHaveBeenCalled();
      expect(console.error).toHaveBeenCalledWith('Parent group ID is required for copy operation');
    });

    it('should work without onCopy callback', async () => {
      (nifiApiService.copyProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers({
        ...defaultProps,
        onCopy: undefined,
      });

      await handlers.handleCopyProcessGroup();

      expect(nifiApiService.copyProcessGroup).toHaveBeenCalled();
    });
  });

  describe('handleStartProcessGroup', () => {
    it('should start process group successfully', async () => {
      (nifiApiService.startProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleStartProcessGroup();

      expect(nifiApiService.startProcessGroup).toHaveBeenCalledWith('process-group-1');
      expect(console.log).toHaveBeenCalledWith('Starting process group: process-group-1 (Test Process Group)');
      expect(console.log).toHaveBeenCalledWith('Process group started successfully');
      expect(mockOnCopy).toHaveBeenCalled();
    });

    it('should handle start error', async () => {
      const error = new Error('Start failed');
      (nifiApiService.startProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleStartProcessGroup();

      expect(console.error).toHaveBeenCalledWith('Failed to start process group:', error);
    });
  });

  describe('handleStopProcessGroup', () => {
    it('should stop process group successfully', async () => {
      (nifiApiService.stopProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleStopProcessGroup();

      expect(nifiApiService.stopProcessGroup).toHaveBeenCalledWith('process-group-1');
      expect(console.log).toHaveBeenCalledWith('Stopping process group: process-group-1 (Test Process Group)');
      expect(console.log).toHaveBeenCalledWith('Process group stopped successfully');
      expect(mockOnCopy).toHaveBeenCalled();
    });

    it('should handle stop error', async () => {
      const error = new Error('Stop failed');
      (nifiApiService.stopProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleStopProcessGroup();

      expect(console.error).toHaveBeenCalledWith('Failed to stop process group:', error);
    });
  });

  describe('handleEnableProcessGroup', () => {
    it('should enable process group successfully', async () => {
      (nifiApiService.enableProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleEnableProcessGroup();

      expect(nifiApiService.enableProcessGroup).toHaveBeenCalledWith('process-group-1');
      expect(console.log).toHaveBeenCalledWith('Enabling process group: process-group-1 (Test Process Group)');
      expect(console.log).toHaveBeenCalledWith('Process group enabled successfully');
      expect(mockSetIsBoxDisabled).toHaveBeenCalledWith(false);
      expect(mockOnCopy).toHaveBeenCalled();
    });

    it('should handle enable error', async () => {
      const error = new Error('Enable failed');
      (nifiApiService.enableProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleEnableProcessGroup();

      expect(console.error).toHaveBeenCalledWith('Failed to enable process group:', error);
      expect(mockSetIsBoxDisabled).not.toHaveBeenCalled();
    });
  });

  describe('handleDisableProcessGroup', () => {
    it('should disable process group successfully', async () => {
      (nifiApiService.disableProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleDisableProcessGroup();

      expect(nifiApiService.disableProcessGroup).toHaveBeenCalledWith('process-group-1');
      expect(console.log).toHaveBeenCalledWith('Disabling process group: process-group-1 (Test Process Group)');
      expect(console.log).toHaveBeenCalledWith('Process group disabled successfully');
      expect(mockSetIsBoxDisabled).toHaveBeenCalledWith(true);
      expect(mockOnCopy).toHaveBeenCalled();
    });

    it('should handle disable error', async () => {
      const error = new Error('Disable failed');
      (nifiApiService.disableProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleDisableProcessGroup();

      expect(console.error).toHaveBeenCalledWith('Failed to disable process group:', error);
      expect(mockSetIsBoxDisabled).not.toHaveBeenCalled();
    });
  });

  describe('handleDeleteConfirm', () => {
    it('should delete process group successfully', async () => {
      (nifiApiService.deleteProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleDeleteConfirm();

      expect(nifiApiService.deleteProcessGroup).toHaveBeenCalledWith('process-group-1');
      expect(console.log).toHaveBeenCalledWith('Deleting process group: process-group-1 (Test Process Group)');
      expect(console.log).toHaveBeenCalledWith('Process group deleted successfully');
      expect(mockOnDelete).toHaveBeenCalled();
      expect(mockSetShowDeleteWarning).toHaveBeenCalledWith(false);
    });

    it('should handle delete error', async () => {
      const error = new Error('Delete failed');
      (nifiApiService.deleteProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleDeleteConfirm();

      expect(console.error).toHaveBeenCalledWith('Failed to delete process group:', error);
      expect(mockOnDelete).not.toHaveBeenCalled();
      expect(mockSetShowDeleteWarning).toHaveBeenCalledWith(false);
    });

    it('should always hide delete warning in finally block', async () => {
      const error = new Error('Delete failed');
      (nifiApiService.deleteProcessGroup as jest.Mock).mockRejectedValue(error);

      const handlers = createProcessGroupHandlers(defaultProps);

      await handlers.handleDeleteConfirm();

      expect(mockSetShowDeleteWarning).toHaveBeenCalledWith(false);
    });

    it('should work without onDelete callback', async () => {
      (nifiApiService.deleteProcessGroup as jest.Mock).mockResolvedValue({});

      const handlers = createProcessGroupHandlers({
        ...defaultProps,
        onDelete: undefined,
      });

      await handlers.handleDeleteConfirm();

      expect(nifiApiService.deleteProcessGroup).toHaveBeenCalled();
      expect(mockSetShowDeleteWarning).toHaveBeenCalledWith(false);
    });
  });

  describe('handleDeleteCancel', () => {
    it('should hide delete warning', () => {
      const handlers = createProcessGroupHandlers(defaultProps);

      handlers.handleDeleteCancel();

      expect(mockSetShowDeleteWarning).toHaveBeenCalledWith(false);
    });
  });
});

import { createAsyncHandler } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxHandlersUtils';

describe('ProcessGroupBoxHandlersUtils - createAsyncHandler', () => {
  const context = { id: 'test-id', name: 'Test Name', onCopy: jest.fn() };
  afterEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockRestore();
    jest.spyOn(console, 'error').mockRestore();
  });

  it('calls apiCall and onSuccess, logs success', async () => {
    const apiCall = jest.fn().mockResolvedValue({});
    const onSuccess = jest.fn();
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    await createAsyncHandler(context, {
      actionName: 'TestAction',
      apiCall,
      onSuccess,
    });
    expect(apiCall).toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith('TestAction: test-id (Test Name)');
    expect(logSpy).toHaveBeenCalledWith('TestAction completed successfully');
  });

  it('calls onError and logs error if apiCall fails', async () => {
    const apiCall = jest.fn().mockRejectedValue(new Error('fail'));
    const onError = jest.fn();
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await createAsyncHandler(context, {
      actionName: 'TestAction',
      apiCall,
      onError,
    });
    expect(apiCall).toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    expect(errorSpy).toHaveBeenCalledWith('Failed to testaction:', expect.any(Error));
  });

  it('does not throw if onSuccess/onError are missing', async () => {
    const apiCall = jest.fn().mockResolvedValue({});
    await expect(createAsyncHandler(context, {
      actionName: 'TestAction',
      apiCall,
    })).resolves.not.toThrow();
    const apiCallFail = jest.fn().mockRejectedValue(new Error('fail'));
    await expect(createAsyncHandler(context, {
      actionName: 'TestAction',
      apiCall: apiCallFail,
    })).resolves.not.toThrow();
  });
});

describe('ProcessGroupBoxProcessGroupHandlers', () => {
  const mockSetCopyResponse = jest.fn();
  const mockOnDelete = jest.fn();
  const mockSetIsBoxDisabled = jest.fn();
  const context = {
    id: 'pg-1',
    name: 'PG1',
    parentGroupId: 'parent-1',
    position: { x: 10, y: 20 },
    setCopyResponse: mockSetCopyResponse,
    onDelete: mockOnDelete,
    setIsBoxDisabled: mockSetIsBoxDisabled,
  };
  const handlers = require('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessGroupHandlers');

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  it('handleProcessGroupCopy calls setCopyResponse with response and position', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.copyProcessGroup = jest.fn().mockResolvedValue({ result: 'ok' });
    await handlers.handleProcessGroupCopy(context);
    expect(mockSetCopyResponse).toHaveBeenCalledWith({ response: { result: 'ok' }, position: { x: 10, y: 20 } });
  });

  it('handleProcessGroupCopy logs error if parentGroupId missing', async () => {
    await handlers.handleProcessGroupCopy({ ...context, parentGroupId: undefined });
    expect(console.error).toHaveBeenCalledWith('[COPY] Parent group ID is required for copy operation');
  });

  it('handleProcessGroupCopy logs error if setCopyResponse missing', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.copyProcessGroup = jest.fn().mockResolvedValue({ result: 'ok' });
    await handlers.handleProcessGroupCopy({ ...context, setCopyResponse: undefined });
    expect(console.error).toHaveBeenCalledWith('[COPY] setCopyResponse is NOT available!');
  });

  it('handleProcessGroupDelete calls onDelete after deletion', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.deleteProcessGroup = jest.fn().mockResolvedValue({});
    await handlers.handleProcessGroupDelete(context);
    expect(mockOnDelete).toHaveBeenCalledWith('pg-1');
  });

  it('handleProcessGroupDelete logs error on failure', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.deleteProcessGroup = jest.fn().mockRejectedValue(new Error('fail'));
    await expect(handlers.handleProcessGroupDelete(context)).rejects.toThrow('fail');
    expect(console.error).toHaveBeenCalledWith('Failed to delete process group:', expect.any(Error));
  });

  it('handleProcessGroupEnable sets box enabled', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.enableProcessGroup = jest.fn().mockResolvedValue({});
    await handlers.handleProcessGroupEnable(context);
    expect(mockSetIsBoxDisabled).toHaveBeenCalledWith(false);
  });

  it('handleProcessGroupEnable logs error on failure', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.enableProcessGroup = jest.fn().mockRejectedValue(new Error('fail'));
    await expect(handlers.handleProcessGroupEnable(context)).rejects.toThrow('fail');
    expect(console.error).toHaveBeenCalledWith('Failed to enable process group:', expect.any(Error));
  });

  it('handleProcessGroupDisable sets box disabled', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.disableProcessGroup = jest.fn().mockResolvedValue({});
    await handlers.handleProcessGroupDisable(context);
    expect(mockSetIsBoxDisabled).toHaveBeenCalledWith(true);
  });

  it('handleProcessGroupDisable logs error on failure', async () => {
    require('../../../src/api/nifi/nifiApiService').nifiApiService.disableProcessGroup = jest.fn().mockRejectedValue(new Error('fail'));
    await expect(handlers.handleProcessGroupDisable(context)).rejects.toThrow('fail');
    expect(console.error).toHaveBeenCalledWith('Failed to disable process group:', expect.any(Error));
  });
});

