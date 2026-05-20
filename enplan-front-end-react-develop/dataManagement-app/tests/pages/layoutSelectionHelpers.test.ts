import {
  isProcessGroupSelected,
} from '../../src/pages/layoutSelectionHelpers';

describe('layoutSelectionHelpers', () => {
  describe('isProcessGroupSelected', () => {
    it('should return true when both id and name are provided', () => {
      expect(isProcessGroupSelected('group-id', 'Group Name')).toBe(true);
    });

    it('should return false when id is undefined', () => {
      expect(isProcessGroupSelected(undefined, 'Group Name')).toBe(false);
    });

    it('should return false when name is undefined', () => {
      expect(isProcessGroupSelected('group-id', undefined)).toBe(false);
    });

    it('should return false when both are undefined', () => {
      expect(isProcessGroupSelected(undefined, undefined)).toBe(false);
    });

    it('should return false when both are empty strings', () => {
      expect(isProcessGroupSelected('', '')).toBe(false);
    });

    it('should return false when id is empty string', () => {
      expect(isProcessGroupSelected('', 'Group Name')).toBe(false);
    });

    it('should return false when name is empty string', () => {
      expect(isProcessGroupSelected('group-id', '')).toBe(false);
    });
  });
});

