import {
  createActionHandlers,
  handleMenuItemClickAction,
  ProcessGroupBoxActionHandlers,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxActionHelpers';
import { ProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';

describe('ProcessGroupBoxActionHelpers', () => {
  describe('createActionHandlers', () => {
    const mockState: Partial<ProcessGroupBoxState> = {
      setShowDeleteWarning: jest.fn(),
    };

    const mockHandlers: ProcessGroupBoxActionHandlers = {
      handleCopyProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleStartProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleStopProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleEnableProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleDisableProcessGroup: jest.fn().mockResolvedValue(undefined),
      handleConfigure: jest.fn().mockResolvedValue(undefined),
    };

    it('should create action handlers map with all actions', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers).toHaveProperty('delete');
      expect(handlers).toHaveProperty('copy');
      expect(handlers).toHaveProperty('start');
      expect(handlers).toHaveProperty('stop');
      expect(handlers).toHaveProperty('enable');
      expect(handlers).toHaveProperty('disable');
      expect(handlers).toHaveProperty('configure');
    });

    it('should set delete warning when delete action is called', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      handlers['delete']();
      
      expect(mockState.setShowDeleteWarning).toHaveBeenCalledWith(true);
    });

    it('should return copy handler', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers['copy']).toBe(mockHandlers.handleCopyProcessGroup);
    });

    it('should return start handler', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers['start']).toBe(mockHandlers.handleStartProcessGroup);
    });

    it('should return stop handler', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers['stop']).toBe(mockHandlers.handleStopProcessGroup);
    });

    it('should return enable handler', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers['enable']).toBe(mockHandlers.handleEnableProcessGroup);
    });

    it('should return disable handler', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers['disable']).toBe(mockHandlers.handleDisableProcessGroup);
    });

    it('should return configure handler', () => {
      const handlers = createActionHandlers(mockState as ProcessGroupBoxState, mockHandlers);
      
      expect(handlers['configure']).toBe(mockHandlers.handleConfigure);
    });
  });

  describe('handleMenuItemClickAction', () => {
    const mockActionHandlers: Record<string, () => Promise<void> | void> = {
      'copy': jest.fn().mockResolvedValue(undefined),
      'delete': jest.fn(),
      'unknown': undefined,
    };

    const mockEvent = {
      stopPropagation: jest.fn(),
    } as unknown as React.MouseEvent;

    const mockHandleMenuClose = jest.fn();

    it('should stop event propagation', async () => {
      await handleMenuItemClickAction(
        'copy',
        mockEvent,
        mockActionHandlers,
        'test-id',
        mockHandleMenuClose
      );
      
      expect(mockEvent.stopPropagation).toHaveBeenCalled();
    });

    it('should call handler when action exists', async () => {
      await handleMenuItemClickAction(
        'copy',
        mockEvent,
        mockActionHandlers,
        'test-id',
        mockHandleMenuClose
      );
      
      expect(mockActionHandlers['copy']).toHaveBeenCalled();
    });

    it('should log when action does not exist', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await handleMenuItemClickAction(
        'unknown-action',
        mockEvent,
        mockActionHandlers,
        'test-id',
        mockHandleMenuClose
      );
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Action: unknown-action for process group: test-id');
      
      consoleLogSpy.mockRestore();
    });

    it('should close menu after handling action', async () => {
      await handleMenuItemClickAction(
        'copy',
        mockEvent,
        mockActionHandlers,
        'test-id',
        mockHandleMenuClose
      );
      
      expect(mockHandleMenuClose).toHaveBeenCalled();
    });

    it('should handle synchronous handlers', async () => {
      const syncHandler = jest.fn();
      const handlers = { 'sync-action': syncHandler };
      
      await handleMenuItemClickAction(
        'sync-action',
        mockEvent,
        handlers,
        'test-id',
        mockHandleMenuClose
      );
      
      expect(syncHandler).toHaveBeenCalled();
      expect(mockHandleMenuClose).toHaveBeenCalled();
    });
  });
});

