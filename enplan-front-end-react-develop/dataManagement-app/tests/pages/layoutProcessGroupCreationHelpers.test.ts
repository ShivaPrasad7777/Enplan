import {
  handleCreateProcessGroupAction,
  ProcessGroupCreationInput,
  ProcessGroupCreationHelpers,
} from '../../src/pages/layoutProcessGroupCreationHelpers';
import { createProcessGroup } from '../../src/store/Actions/nifiActions';

jest.mock('../../src/store/Actions/nifiActions');

describe('layoutProcessGroupCreationHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleCreateProcessGroupAction', () => {
    const mockInput: ProcessGroupCreationInput = {
      nameValue: 'Test Group',
      parentGroupId: 'parent-id',
      processGroups: [{ id: 'group-1' }],
      selectedParam: 'param-1',
    };

    const mockHelpers: ProcessGroupCreationHelpers = {
      calculateNewProcessGroupPosition: jest.fn().mockReturnValue({ x: 100, y: 200 }),
      validateProcessGroupCreation: jest.fn().mockReturnValue(true),
      handleProcessGroupCreationSuccess: jest.fn(),
      setProcessGroups: jest.fn(),
      handleReset: jest.fn(),
      setIsSliderOpen: jest.fn(),
    };

    it('should create process group when validation passes and call success handler', async () => {
      const SUCCESS_TYPE = 'nifi/createProcessGroup/fulfilled';
      (createProcessGroup as any).fulfilled = { type: SUCCESS_TYPE, match: (action: any) => action.type === SUCCESS_TYPE };

      const dispatch = jest.fn().mockResolvedValue({
        type: SUCCESS_TYPE,
        payload: { id: 'new-group-id' },
      });

      await handleCreateProcessGroupAction(mockInput, dispatch as any, mockHelpers);

      expect(mockHelpers.validateProcessGroupCreation).toHaveBeenCalledWith('Test Group', 'parent-id');
      expect(mockHelpers.calculateNewProcessGroupPosition).toHaveBeenCalledWith(mockInput.processGroups);
      expect(dispatch).toHaveBeenCalled();
      expect(mockHelpers.handleProcessGroupCreationSuccess).toHaveBeenCalledWith(
        { id: 'new-group-id' },
        'param-1',
        mockInput.processGroups,
        mockHelpers.setProcessGroups,
        undefined
      );
      expect(mockHelpers.handleReset).toHaveBeenCalled();
      expect(mockHelpers.setIsSliderOpen).toHaveBeenCalledWith(false);
    });

    it('should pass through isInsideProcessGroup when provided', async () => {
      const SUCCESS_TYPE = 'nifi/createProcessGroup/fulfilled';
      (createProcessGroup as any).fulfilled = { type: SUCCESS_TYPE, match: (action: any) => action.type === SUCCESS_TYPE };

      const helpersWithInside = {
        ...mockHelpers,
        isInsideProcessGroup: true,
      };

      const dispatch = jest.fn().mockResolvedValue({ type: SUCCESS_TYPE, payload: { id: 'inside-group' } });

      await handleCreateProcessGroupAction(mockInput, dispatch as any, helpersWithInside);

      expect(helpersWithInside.handleProcessGroupCreationSuccess).toHaveBeenCalledWith(
        { id: 'inside-group' },
        'param-1',
        mockInput.processGroups,
        helpersWithInside.setProcessGroups,
        true
      );
    });

    it('should not create when validation fails', async () => {
      const dispatch = jest.fn();
      const helpersWithInvalidValidation = {
        ...mockHelpers,
        validateProcessGroupCreation: jest.fn().mockReturnValue(false),
      };

      await handleCreateProcessGroupAction(mockInput, dispatch as any, helpersWithInvalidValidation);

      expect(helpersWithInvalidValidation.validateProcessGroupCreation).toHaveBeenCalled();
      expect(dispatch).not.toHaveBeenCalled();
    });

    it('should handle creation failure', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const dispatch = jest.fn().mockResolvedValue({
        type: createProcessGroup.rejected.type,
      });
      (createProcessGroup as any).rejected = { type: 'rejected' };
      (createProcessGroup as any).fulfilled = { match: () => false };

      await handleCreateProcessGroupAction(mockInput, dispatch as any, mockHelpers);

      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(mockHelpers.handleReset).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should handle error during creation', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const dispatch = jest.fn().mockRejectedValue(new Error('Creation failed'));

      await handleCreateProcessGroupAction(mockInput, dispatch as any, mockHelpers);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error creating process group:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });
  });
});

