/**
 * Tests for PermissionTableConstants
 */
import { getHeaderCellStyles } from '../../../src/components/userManagement/PermissionTableConstants';

describe('PermissionTableConstants', () => {
  describe('getHeaderCellStyles', () => {
    it('returns width and border when width is explicit and not last column', () => {
      const result = getHeaderCellStyles('200px', false);
      expect(result).toHaveProperty('width', '200px');
      expect(result).toHaveProperty('height', '42px');
      expect(result).toHaveProperty('display', 'flex');
      expect(result).toHaveProperty('borderRight', '1px solid #e0e0e0');
    });

    it('parses flex widths and trims whitespace', () => {
      const r1 = getHeaderCellStyles('flex: 1', false);
      expect(r1).toHaveProperty('flex', '1');
      expect(r1).not.toHaveProperty('width');

      const r2 = getHeaderCellStyles('flex:  3  ', false);
      expect(r2.flex).toBe('3');
    });

    it('removes border when isLastColumn is true', () => {
      const result = getHeaderCellStyles('200px', true);
      expect(result.borderRight).toBe('none');
    });
  });
});


