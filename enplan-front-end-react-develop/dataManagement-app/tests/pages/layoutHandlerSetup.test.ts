import {
  createLayoutHandlers,
  createLayoutStateSetters,
  createLayoutActionHandlers,
} from '../../src/pages/layoutHandlerSetup';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';
import { handleBoxDoubleClickAction, handleBreadcrumbClickAction } from '../../src/pages/layoutHandlerHelpers';

jest.mock('../../src/api/nifi/nifiApiService');
jest.mock('../../src/pages/layoutHandlerHelpers');

describe('layoutHandlerSetup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createLayoutStateSetters', () => {
    it('should create state setters object', () => {
      const setIsInsideProcessGroup = jest.fn();
      const setCurrentProcessGroupName = jest.fn();
      const setSelectedBoxId = jest.fn();
      const setSelectedBoxName = jest.fn();
      const setParentGroupId = jest.fn();
      const setProcessorsWithReposition = jest.fn();

      const result = createLayoutStateSetters(
        setIsInsideProcessGroup,
        setCurrentProcessGroupName,
        setSelectedBoxId,
        setSelectedBoxName,
        setParentGroupId,
        setProcessorsWithReposition
      );

      expect(result.setIsInsideProcessGroup).toBe(setIsInsideProcessGroup);
      expect(result.setCurrentProcessGroupName).toBe(setCurrentProcessGroupName);
      expect(result.setSelectedBoxId).toBe(setSelectedBoxId);
      expect(result.setSelectedBoxName).toBe(setSelectedBoxName);
      expect(result.setParentGroupId).toBe(setParentGroupId);
      expect(result.setProcessorsWithReposition).toBe(setProcessorsWithReposition);
    });
  });

  describe('createLayoutActionHandlers', () => {
    it('should create action handlers object', () => {
      const result = createLayoutActionHandlers();

      expect(result.getRootProcessGroupId).toBeDefined();
      expect(result.handleBoxDoubleClickAction).toBe(handleBoxDoubleClickAction);
      expect(result.handleBreadcrumbClickAction).toBe(handleBreadcrumbClickAction);
    });

    it('should call nifiApiService.getRootProcessGroupId when getRootProcessGroupId is called', async () => {
      (nifiApiService.getRootProcessGroupId as jest.Mock).mockResolvedValue('root-id');
      const handlers = createLayoutActionHandlers();

      const result = await handlers.getRootProcessGroupId();

      expect(nifiApiService.getRootProcessGroupId).toHaveBeenCalled();
      expect(result).toBe('root-id');
    });
  });

  describe('createLayoutHandlers', () => {
    it('should create handlers that call action handlers', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const stateSetters = {
        setIsInsideProcessGroup: jest.fn(),
        setCurrentProcessGroupName: jest.fn(),
        setSelectedBoxId: jest.fn(),
        setSelectedBoxName: jest.fn(),
        setParentGroupId: jest.fn(),
        setProcessorsWithReposition: jest.fn(),
      };
      const actionHandlers = {
        getRootProcessGroupId: jest.fn().mockResolvedValue('root-id'),
        handleBoxDoubleClickAction: jest.fn(),
        handleBreadcrumbClickAction: jest.fn().mockResolvedValue(undefined),
      };

      const { handleBoxDoubleClick, handleBreadcrumbClick } = createLayoutHandlers(stateSetters, actionHandlers);

      handleBoxDoubleClick('box-id', 'Box Name');

      expect(consoleLogSpy).toHaveBeenCalledWith('Layout: Double-clicked on process group:', 'box-id', 'Box Name');
      expect(actionHandlers.handleBoxDoubleClickAction).toHaveBeenCalledWith(
        'box-id',
        'Box Name',
        stateSetters.setIsInsideProcessGroup,
        stateSetters.setCurrentProcessGroupName,
        stateSetters.setSelectedBoxId,
        stateSetters.setSelectedBoxName,
        stateSetters.setParentGroupId
      );

      consoleLogSpy.mockRestore();
    });

    it('should create breadcrumb click handler', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const stateSetters = {
        setIsInsideProcessGroup: jest.fn(),
        setCurrentProcessGroupName: jest.fn(),
        setSelectedBoxId: jest.fn(),
        setSelectedBoxName: jest.fn(),
        setParentGroupId: jest.fn(),
        setProcessorsWithReposition: jest.fn(),
      };
      const actionHandlers = {
        getRootProcessGroupId: jest.fn().mockResolvedValue('root-id'),
        handleBoxDoubleClickAction: jest.fn(),
        handleBreadcrumbClickAction: jest.fn().mockResolvedValue(undefined),
      };

      const { handleBreadcrumbClick } = createLayoutHandlers(stateSetters, actionHandlers);

      await handleBreadcrumbClick();

      expect(consoleLogSpy).toHaveBeenCalledWith('Layout: Navigating back to main view');
      expect(actionHandlers.handleBreadcrumbClickAction).toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });
  });
});

