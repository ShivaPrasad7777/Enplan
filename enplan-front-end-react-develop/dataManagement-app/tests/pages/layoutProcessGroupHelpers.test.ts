import {
  calculateNewProcessGroupPosition,
  validateProcessGroupCreation,
  handleProcessGroupCreationSuccess,
} from '../../src/pages/layoutProcessGroupHelpers';
import { NIFI_CONFIG } from '../../src/config/nifiConfig';
import { mapProcessGroupForDisplay } from '../../src/utils/processGroupMapper';

jest.mock('../../src/config/nifiConfig', () => ({
  NIFI_CONFIG: {
    DEFAULT_POSITION: { x: 100, y: 200 },
    POSITION_OFFSET: { x: 150, y: 0 },
  },
}));
jest.mock('../../src/utils/processGroupMapper');

describe('layoutProcessGroupHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateNewProcessGroupPosition', () => {
    it('should return default position when processGroups array is empty', () => {
      const result = calculateNewProcessGroupPosition([]);

      expect(result).toEqual({
        x: 100,
        y: 200,
      });
    });

    it('should return default position when processGroups is null', () => {
      const result = calculateNewProcessGroupPosition(null as any);

      expect(result).toEqual({
        x: 100,
        y: 200,
      });
    });

    it('should return default position when processGroups is undefined', () => {
      const result = calculateNewProcessGroupPosition(undefined as any);

      expect(result).toEqual({
        x: 100,
        y: 200,
      });
    });

    it('should calculate position based on max X of groups on same Y level', () => {
      const processGroups = [
        { position: { x: 100, y: 200 } },
        { position: { x: 250, y: 200 } },
        { position: { x: 400, y: 200 } },
      ];

      const result = calculateNewProcessGroupPosition(processGroups);

      // Max X is 400, so new position should be 400 + 150 = 550
      expect(result).toEqual({
        x: 550,
        y: 200,
      });
    });

    it('should ignore groups on different Y levels (not within 50px)', () => {
      const processGroups = [
        { position: { x: 100, y: 200 } },
        { position: { x: 250, y: 200 } },
        { position: { x: 500, y: 300 } }, // Different Y level - should be ignored
        { position: { x: 600, y: 100 } }, // Different Y level - should be ignored
      ];

      const result = calculateNewProcessGroupPosition(processGroups);

      // Max X among same Y level (200) is 250, so new position should be 250 + 150 = 400
      expect(result).toEqual({
        x: 400,
        y: 200,
      });
    });

    it('should consider groups within 50px of base Y as same level', () => {
      const processGroups = [
        { position: { x: 100, y: 200 } },
        { position: { x: 250, y: 210 } }, // Within 50px tolerance
        { position: { x: 400, y: 190 } }, // Within 50px tolerance
        { position: { x: 500, y: 260 } }, // Outside 50px tolerance - should be ignored
      ];

      const result = calculateNewProcessGroupPosition(processGroups);

      // Max X among same Y level is 400 (position.y = 190 is within tolerance)
      expect(result).toEqual({
        x: 550,
        y: 200,
      });
    });

    it('should ignore groups exactly 50px away from base Y (boundary)', () => {
      const processGroups = [
        { position: { x: 100, y: 150 } }, // 50px above base (200 - 50)
        { position: { x: 250, y: 250 } }, // 50px below base (200 + 50)
        { position: { x: 400, y: 199 } }, // within tolerance
      ];

      const result = calculateNewProcessGroupPosition(processGroups);

      // Only the group at y=199 should be considered, max x = 400
      expect(result).toEqual({ x: 550, y: 200 });
    });

    it('should use default X when no groups on same Y level', () => {
      const processGroups = [
        { position: { x: 500, y: 100 } }, // Different Y level
        { position: { x: 600, y: 300 } }, // Different Y level
      ];

      const result = calculateNewProcessGroupPosition(processGroups);

      // No groups on same Y level, so use default X + offset
      expect(result).toEqual({
        x: 250, // DEFAULT_POSITION.x (100) + POSITION_OFFSET.x (150)
        y: 200,
      });
    });

    it('should handle single process group', () => {
      const processGroups = [
        { position: { x: 100, y: 200 } },
      ];

      const result = calculateNewProcessGroupPosition(processGroups);

      expect(result).toEqual({
        x: 250, // 100 + 150
        y: 200,
      });
    });
  });

  describe('validateProcessGroupCreation', () => {
    it('should return true when name and parentGroupId are provided', () => {
      expect(validateProcessGroupCreation('Test Group', 'parent-id')).toBe(true);
    });

    it('should return false when name is empty', () => {
      expect(validateProcessGroupCreation('', 'parent-id')).toBe(false);
    });

    it('should return false for whitespace-only names', () => {
      // Whitespace-only strings should be treated as invalid
      expect(validateProcessGroupCreation('   ', 'parent-id')).toBe(false);
    });

    it('should return false when name is undefined', () => {
      expect(validateProcessGroupCreation(undefined as any, 'parent-id')).toBe(false);
    });

    it('should return false when name is null', () => {
      expect(validateProcessGroupCreation(null as any, 'parent-id')).toBe(false);
    });

    it('should return false when parentGroupId is null', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      expect(validateProcessGroupCreation('Test Group', null)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Parent group ID not available');

      consoleErrorSpy.mockRestore();
    });

    it('should return false when both name and parentGroupId are invalid', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      expect(validateProcessGroupCreation('', null)).toBe(false);

      consoleErrorSpy.mockRestore();
    });

    it('should return false and log error when parentGroupId is undefined', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(validateProcessGroupCreation('Valid Name', undefined as any)).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Parent group ID not available');

      consoleErrorSpy.mockRestore();
    });

    it('should accept valid name with special characters', () => {
      expect(validateProcessGroupCreation('Test-Group_123', 'parent-id')).toBe(true);
    });
  });

  describe('handleProcessGroupCreationSuccess', () => {
    it('should add new process group to list when not inside process group', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id', name: 'New Group' };
      const processGroups = [{ id: 'group-1' }];
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id', name: 'New Group' });

      handleProcessGroupCreationSuccess(apiResponse, 'param-1', processGroups, setProcessGroups, false);

      expect(mapProcessGroupForDisplay).toHaveBeenCalledWith(apiResponse);
      expect(setProcessGroups).toHaveBeenCalledWith([
        { id: 'group-1' },
        { id: 'new-group-id', name: 'New Group', parameterContext: 'param-1' },
      ]);
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Process group created successfully and added to local state:',
        apiResponse
      );

      consoleLogSpy.mockRestore();
    });

    it('should NOT add to local state when inside process group', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id', name: 'New Group' };
      const processGroups = [{ id: 'group-1' }];
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id', name: 'New Group' });

      handleProcessGroupCreationSuccess(apiResponse, 'param-1', processGroups, setProcessGroups, true);

      expect(mapProcessGroupForDisplay).toHaveBeenCalledWith(apiResponse);
      expect(setProcessGroups).not.toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Process group created inside processor view - will appear after navigating back:',
        apiResponse
      );

      consoleLogSpy.mockRestore();
    });

    it('should use empty string when selectedParam is empty (not None)', () => {
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id' };
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id' });

      handleProcessGroupCreationSuccess(apiResponse, '', [], setProcessGroups, false);

      // Empty string is truthy, so it's used as-is (not replaced with 'None')
      expect(setProcessGroups).toHaveBeenCalledWith([
        { id: 'new-group-id', parameterContext: '' },
      ]);
    });

    it('should use None when selectedParam is null', () => {
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id' };
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id' });

      handleProcessGroupCreationSuccess(apiResponse, null as any, [], setProcessGroups, false);

      expect(setProcessGroups).toHaveBeenCalledWith([
        { id: 'new-group-id', parameterContext: 'None' },
      ]);
    });

    it('should use None when selectedParam is undefined', () => {
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id' };
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id' });

      handleProcessGroupCreationSuccess(apiResponse, undefined as any, [], setProcessGroups, false);

      expect(setProcessGroups).toHaveBeenCalledWith([
        { id: 'new-group-id', parameterContext: 'None' },
      ]);
    });

    it('should handle empty processGroups array', () => {
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id' };
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id' });

      handleProcessGroupCreationSuccess(apiResponse, 'param-1', [], setProcessGroups, false);

      expect(setProcessGroups).toHaveBeenCalledWith([
        { id: 'new-group-id', parameterContext: 'param-1' },
      ]);
    });

    it('should default to not inside process group when flag is undefined', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setProcessGroups = jest.fn();
      const apiResponse = { id: 'new-group-id' };
      (mapProcessGroupForDisplay as jest.Mock).mockReturnValue({ id: 'new-group-id' });

      handleProcessGroupCreationSuccess(apiResponse, 'param-1', [], setProcessGroups);

      expect(setProcessGroups).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Process group created successfully and added to local state:',
        apiResponse
      );

      consoleLogSpy.mockRestore();
    });
  });
});

